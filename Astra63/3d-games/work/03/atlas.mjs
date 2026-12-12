import assert from 'node:assert/strict'
import {mkdir,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {server} from './server.mjs'
import {route} from './route.mjs'
const web=server().listen(0,'127.0.0.1')
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
const phone=process.argv.includes('--phone'),prefix=phone?'phone-':''
const errors=[],folder='.cache/evidence/',maps=[],awards=[],screens=[]
await mkdir(folder,{recursive:true})
try{
  const context=await browser.newContext(phone?{viewport:{width:390,height:844},isMobile:true,hasTouch:true}:{viewport:{width:1280,height:720}})
  const page=await context.newPage()
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await page.addInitScript(()=>{
    let pending=[],now=0
    window.requestAnimationFrame=f=>pending.push(f)
    window.advance=()=>{
      now=now?now+60:performance.now()
      const list=pending;pending=[]
      for(const fn of list)fn(now)
    }
  })
  await page.goto('http://127.0.0.1:'+web.address().port+'/games/03/')
  const tick=()=>page.evaluate(()=>window.advance())
  const snap=async name=>{
    await page.evaluate(()=>document.fonts.ready)
    await page.screenshot({path:folder+prefix+name+'.png'})
    screens.push(name)
  }
  async function select(selector){
    const r=await page.locator(selector).boundingBox()
    assert.ok(r,selector)
    const x=r.x+r.width*.5,y=r.y+r.height*.5
    if(phone)await page.touchscreen.tap(x,y)
    else await page.mouse.click(x,y)
  }
  const atlas=async(name,open=true)=>{
    if(open){
      if(phone)await select('#mapBtn')
      else await page.keyboard.press('Tab')
    }
    await tick()
    assert.equal(await page.locator('#ports button:visible').count(),5)
    const counts=await page.locator('.isle strong').allTextContents()
    assert.equal(counts.length,5)
    const n=counts.reduce((n,str)=>n+parseInt(str),0)
    assert.equal(await page.locator('#mapTotal').textContent(),n+' / 30')
    maps.push({name,counts,n})
    await snap(name)
  }
  await tick()
  await page.keyboard.press('Enter')
  await atlas('atlas-start')
  if(phone)await select('#closeMap')
  else await page.keyboard.press('Escape')
  assert.equal(await page.locator('#hud').isVisible(),true)
  const {steps}=route(true,true)
  let prev=[]
  for(const [index,step] of steps.entries()){
    for(const b of prev)if(!step.buttons.includes(b))await page.keyboard.up(b)
    if(step.map!=null){
      if(step.resume)await select('#more')
      await atlas('atlas-'+step.taken,!step.resume)
      await select('[data-isle="'+step.map+'"]')
      assert.equal(await page.locator('#hud').isVisible(),true)
    }
    for(const b of step.buttons)if(!prev.includes(b))await page.keyboard.down(b)
    prev=step.buttons
    await tick()
    if([544,607,676,725,770,916,958,1008].includes(index))await snap('journey-'+index)
    if(step.events.includes('coin')){
      const count=Number(await page.locator('#money').textContent())
      assert.equal(count,step.taken,'collection at '+index+': '+count+' / '+step.taken)
    }
    if(step.events.includes('crown')){
      assert.match(await page.locator('#event').innerText(),/Sky Crown/)
      awards.push('crown')
    }
    if(step.events.includes('win')){
      assert.equal(await page.locator('#heading').innerText(),'Crownspire Awakes!')
      // The neutral replay leaves all eight optional wind rings to explore.
      assert.equal(await page.locator('#more').isVisible(),true)
      assert.match(await page.locator('#copy').innerText(),/Wind rings\s*0 \/ 8/)
      if(step.taken===30)assert.match(await page.locator('#copy').innerText(),/Sky Crown earned/)
      awards.push('win-'+step.taken)
      await snap('end-'+step.taken)
    }
    if(index===976){
      await atlas('atlas-complete')
      if(process.argv.includes('--before')){
        const {width,height}=page.viewportSize()
        const x=width*.337,y=height*.497
        if(phone)await page.touchscreen.tap(x,y)
        else await page.mouse.click(x,y)
        await tick()
        const visible=await page.locator('#atlas').isVisible()
        await snap('old-'+prefix+'ring-map')
        await writeFile(folder+'old-'+prefix+'ring-map.json',JSON.stringify({x,y,visible,ringButtons:await page.locator('[data-ring]').count(),errors}))
        assert.ok(visible)
      }
      await select('#mainQuest')
    }
  }
  for(const b of prev)await page.keyboard.up(b)
  assert.deepEqual(awards,['win-19','crown','win-30'])
  // The second tab uses the same origin with a natural frame clock.
  const tab=await page.context().newPage()
  tab.on('pageerror',e=>errors.push(e.message))
  tab.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await tab.goto(page.url())
  await tab.evaluate(()=>document.fonts.ready)
  assert.equal(await tab.locator('#savedIsland').innerText(),'Crownspire')
  assert.equal(await tab.locator('#savedCoins').innerText(),'30/30')
  await tab.screenshot({path:folder+prefix+'crown-title.png'})
  await tab.locator('#play').click()
  assert.equal(await tab.locator('#money').innerText(),'30')
  assert.equal(await tab.locator('#count').textContent(),'3 / 3')
  await tab.waitForTimeout(240)
  await tab.screenshot({path:folder+prefix+'crown-resumed.png'})
  await tab.close()
  await select('#resume')
  await select('#reset0')
  await select('#resume')
  await tick()
  assert.equal(await page.locator('#money').textContent(),'0')
  assert.equal(await page.locator('#count').textContent(),'0 / 3')
  assert.deepEqual(errors,[])
  const proof={frames:steps.length,maps,awards,openInNewTab:'Crownspire, 30 coins, 3 crystals',reset:true,selection:phone?'touch':'Tab and click',errors}
  await writeFile(folder+prefix+'atlas.json',JSON.stringify(proof,null,2))
  console.log(proof)
}finally{await browser.close();web.close()}
