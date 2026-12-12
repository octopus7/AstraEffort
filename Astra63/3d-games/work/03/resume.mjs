import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {mkdir,writeFile} from 'node:fs/promises'
import {server} from './server.mjs'
import {route} from './route.mjs'
const before=process.argv.includes('--before'),phone=process.argv.includes('--phone')
const web=server().listen(0,'127.0.0.1')
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
const url='http://127.0.0.1:'+web.address().port+'/games/03/',folder='.cache/evidence/',prefix=before?'old-':phone?'phone-':''
await mkdir(folder,{recursive:true})
const errors=[],results=[]
const context=await browser.newContext(phone?{viewport:{width:390,height:844},isMobile:true,hasTouch:true}:{viewport:{width:1280,height:720}})
await context.addInitScript(()=>{
  let pending=[],now=0
  window.requestAnimationFrame=f=>pending.push(f)
  window.advance=()=>{
    now=now?now+60:performance.now()
    const list=pending;pending=[]
    for(const fn of list)fn(now)
  }
})
let page
async function open(){
  page=await context.newPage()
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await page.goto(url)
  await ticks(2)
}
const text=selector=>page.locator(selector).textContent()
async function ticks(n=1){for(let i=0;i<n;i++)await page.evaluate(()=>window.advance())}
async function action(selector){
  const r=await page.locator(selector).boundingBox()
  assert.ok(r,selector+' is not visible')
  const x=r.x+r.width/2,y=r.y+r.height/2
  if(phone)await page.touchscreen.tap(x,y)
  else await page.mouse.click(x,y)
}
async function snap(name){
  await page.evaluate(()=>document.fonts.ready)
  await page.screenshot({path:folder+prefix+name+'.png'})
}
async function state(label){
  const row={label,coins:await text('#money'),gems:await text('#count'),quest:await text('#quest')}
  console.log(row)
  results.push(row)
  return row
}
try{
  await open()
  await action('#play')
  const {steps}=route(true)
  let prev=[]
  for(const [index,step] of steps.entries()){
    for(const b of prev)if(!step.buttons.includes(b))await page.keyboard.up(b)
    for(const b of step.buttons)if(!prev.includes(b))await page.keyboard.down(b)
    prev=step.buttons
    await ticks()
    if(index===252)break
  }
  const initial=await state('flying from Blossom Grove')
  assert.equal(initial.coins,'11')
  assert.equal(initial.gems,'2 / 3')
  await snap('interrupted')
  await page.reload();await ticks(3);await snap('after-refresh')
  if(!before){
    assert.match(await text('#saveSummary'),/Blossom Grove/)
    await action('#newGame');await ticks();await action('#reset0');await ticks()
    await snap('replace-confirm')
    await action('#back');await ticks();await action('#closeTrips');await ticks()
    assert.match(await text('#saveSummary'),/Blossom Grove/)
  }
  await action('#play');await ticks(18);await snap('restored')
  const restored=await state('after reload')
  if(before){
    assert.equal(restored.coins,'0')
  }else{
    assert.equal(restored.coins,initial.coins)
    assert.equal(restored.gems,initial.gems)
    assert.equal(await page.locator('#slots .lit').count(),2)
    assert.equal(await page.locator('#friendTask').isHidden(),true)
    await action('#mapBtn');await ticks()
    assert.match(await text('.isle.here'),/Blossom Grove/)
    await action('[data-isle="0"]');await ticks(4)
    assert.equal(await text('#quest'),'Travel to Windward Point')
    await action('#pauseBtn');await ticks()
    await snap('save-pause')
    assert.match(await text('#copy'),/Saved/)
    await page.close()
    await open();await action('#play');await ticks(18)
    const reopened=await state('closed tab and reopened')
    assert.equal(reopened.quest,'Travel to Windward Point')
    assert.equal(reopened.coins,initial.coins)
    await page.keyboard.press('r');await ticks(7)
    await action('#pauseBtn');await action('#back');await ticks()
    await action('#newGame');await action('#reset0');await action('#resume');await ticks()
    assert.equal((await state('new game')).coins,'0')
    await page.reload();await ticks()
    assert.ok(await page.locator('#saveSummary').isHidden())
    await page.addInitScript(()=>{
      Object.defineProperty(window,'localStorage',{get(){throw new DOMException('Disabled in test','SecurityError')}})
    })
    await page.reload();await ticks();await action('#play')
    await page.keyboard.down('w');await ticks(29);await page.keyboard.up('w');await ticks(19)
    await action('#pauseBtn');await ticks()
    assert.match(await text('#copy'),/Session only/)
    await snap('session-only')
    await action('#back');await ticks()
    assert.equal(await text('#savedIsland'),'Sunwell Ruins')
    await action('#play');await ticks()
    assert.equal((await state('in-memory fallback')).coins,'3')
    await page.reload();await ticks()
    assert.ok(await page.locator('#saveSummary').isHidden())
  }
  assert.deepEqual(errors,[])
  await writeFile(folder+prefix+'resume.json',JSON.stringify({results,errors},null,2))
}finally{await browser.close();web.close()}
