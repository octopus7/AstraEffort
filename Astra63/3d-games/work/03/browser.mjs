import assert from 'node:assert/strict'
import {mkdir,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {server} from './server.mjs'
import {route} from './route.mjs'
const web=server().listen(0,'127.0.0.1')
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
const errors=[],requests=[]
const folder='.cache/evidence/'
await mkdir(folder,{recursive:true})
try {
  const url='http://127.0.0.1:'+web.address().port+'/games/03/'
  const page=await browser.newPage({viewport:{width:1280,height:720}})
  function monitor(page){
    page.on('pageerror',err=>errors.push(err.message))
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
    page.on('request',req=>{if(!req.url().startsWith(url))errors.push(req.url());else requests.push(req.url().slice(url.length))})
  }
  monitor(page)
  // Control only the frame clock. Playwright sends real key presses to the deployed bundle.
  await page.addInitScript(()=>{
    let pending=[],now=0
    window.requestAnimationFrame=f=>pending.push(f)
    window.advance=()=>{
      now=now?now+60:performance.now()
      const list=pending;pending=[]
      for(const fn of list)fn(now)
    }
  })
  await page.goto(url)
  const tick=()=>page.evaluate(()=>window.advance())
  const snap=async name=>{
    if(process.argv.includes('--brief')&&!['flight','victory'].includes(name))return
    await page.evaluate(()=>document.fonts.ready)
    await page.screenshot({path:folder+name+'.png'})
  }
  await tick()
  await snap('menu')
  assert.equal(await page.locator('#title').isVisible(),true,JSON.stringify(errors))
  await page.keyboard.press('Enter')
  await page.keyboard.press('Escape')
  assert.equal(await page.locator('#heading').innerText(),'Paused')
  await page.keyboard.press('Escape')
  const {steps}=route()
  let prev=[],crystals=0,flights=0
  for(const [index,step] of steps.entries()){
    for(const b of prev)if(!step.buttons.includes(b))await page.keyboard.up(b)
    for(const b of step.buttons)if(!prev.includes(b))await page.keyboard.down(b)
    prev=step.buttons
    await tick()
    if(index===11){
      assert.equal(await page.locator('#marker').textContent(),'Sunwell Ruins')
      await snap('play')
    }
    if(index===41){
      await snap('flight')
      assert.equal(await page.locator('#quest').textContent(),'Sunwell Ruins')
    }
    if(index===52)await snap('landing')
    if([68,139,286,324,331,342,355].includes(index))await snap('seal-'+index)
    if([37,47,49].includes(index))await snap('glide-'+index)
    if(index===76||index===154||index===198)await snap('navigation-'+index)
    if(step.events.includes('land')){
      flights++
      console.log('Landed',index,step.island,await page.locator('#quest').textContent())
    }
    if(step.events.includes('gem')){
      crystals++
      await snap('crystal-'+crystals)
      assert.equal(await page.locator('#count').textContent(),crystals+' / 3')
      assert.equal(await page.locator('#slots .lit').count(),crystals)
      assert.equal(await page.locator('#slots i[data-id="'+step.island+'"].lit').count(),1)
      const next=await page.locator('#marker').textContent()
      assert.ok(next.includes(['Blossom Grove','Sunwell Ruins','Crownspire'][crystals-1]),next)
    }
    if(step.events.includes('coin'))assert.equal(await page.locator('#money').textContent(),String(step.taken))
  }
  await snap('victory')
  assert.equal(await page.locator('#heading').innerText(),'Crownspire Awakes!')
  assert.equal(await page.locator('#cover').isVisible(),true)
  assert.equal(await page.locator('#money').textContent(),'8')
  for(const b of prev)await page.keyboard.up(b)
  assert.equal(await page.evaluate(()=>document.activeElement.id),'more')
  await page.locator('#resume').click();await tick()
  assert.equal(await page.locator('#trips').isVisible(),true)
  await page.locator('#reset0').click();await tick()
  assert.equal(await page.locator('#heading').innerText(),'Reset Red Cape?')
  await page.locator('#resume').click();await tick()
  assert.equal(await page.locator('#count').textContent(),'0 / 3')
  assert.equal(await page.locator('#slots .lit').count(),0)
  assert.equal(await page.locator('#money').textContent(),'0')
  assert.equal(await page.locator('#hud').isVisible(),true)
  // Rotate away and refocus with both the keyboard and the on-screen target.
  const targetX=async()=>page.locator('#marker').evaluate(n=>{const r=n.getBoundingClientRect();return r.left+r.width/2})
  for(const press of ['keyboard','pointer']){
    await page.keyboard.down('e')
    for(let n=0;n<13;n++)await tick()
    await page.keyboard.up('e')
    assert.ok(await targetX()<135)
    if(press==='keyboard')await page.keyboard.press('f')
    else {
      const rect=await page.locator('#marker').boundingBox()
      await page.mouse.click(rect.x+rect.width*.5,rect.y+rect.height*.5)
    }
    for(let n=0;n<16;n++)await tick()
    assert.ok(Math.abs((await targetX())-640)<9,'could not face goal')
  }
  // Take an independent detour through the shallows and walk over the lip.
  async function hold(key,n){
    if(key)await page.keyboard.down(key)
    for(let i=0;i<n;i++)await tick()
    if(key)await page.keyboard.up(key)
  }
  await hold('w',29);await hold(null,17)
  assert.equal(await page.locator('#quest').textContent(),'Find the Azure Crystal')
  await hold('a',9)
  await hold('s',4);await snap('spring')
  await hold('s',3);await snap('stream')
  const beforeDrop=await page.locator('#money').textContent()
  assert.equal(beforeDrop,'4')
  await hold('s',5);await hold(null,16)
  assert.equal(await page.locator('#quest').innerText(),'Cloudwhale rescue')
  await page.keyboard.press('Space');await tick()
  assert.equal(await page.locator('#quest').innerText(),'Sky spin!')
  await hold(null,39)
  assert.equal(await page.locator('#event').textContent(),'Back on solid ground')
  assert.equal(await page.locator('#money').textContent(),beforeDrop)
  await snap('return')
  // Attempt the straight route with the Azure crystal alone.
  await page.keyboard.down('w')
  await page.keyboard.press('Space')
  await hold(null,42)
  await snap('one-crystal')
  await hold(null,12)
  await page.keyboard.up('w')
  assert.equal(await page.locator('#count').textContent(),'1 / 3')
  assert.match(await page.locator('#quest').innerText(),/Gate locked/)
  assert.deepEqual(await page.locator('#choices b').allTextContents(),['Rose','Amber'])
  assert.equal(await page.locator('#cover').isVisible(),false)
  await snap('locked')
  const touch=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
  monitor(touch)
  await touch.goto(url)
  await touch.getByRole('button',{name:'How to Play'}).tap({timeout:4000})
  assert.equal(await touch.locator('#heading').innerText(),'How to Play')
  await touch.locator('#resume').tap({timeout:4000})
  await touch.locator('#up').tap({timeout:4000})
  await touch.waitForTimeout(300)
  if(!process.argv.includes('--brief'))await touch.screenshot({path:folder+'touch.png'})
  assert.equal(await touch.locator('#pad').isVisible(),true)
  await touch.locator('#pauseBtn').tap({timeout:4000})
  assert.equal(await touch.locator('#heading').innerText(),'Paused')
  assert.deepEqual(errors,[])
  const report={browser:browser.version(),resolution:'1280x720',replayFrames:steps.length,crystals,flights,coins:steps.at(-1).taken,win:true,restart:true,guideAfterPickups:['Blossom Grove','Sunwell Ruins','Crownspire'],facing:['F','clicked target'],touch:'390x844 help, start, jump tap, pause',errors,requests:[...new Set(requests)],verified:new Date().toISOString()}
  report.detour='Walked through the spring, fell, spun off the cloudwhale and landed holding the same '+beforeDrop+' coins'
  report.seals='Verified the matching slot lit after every pickup, none lit on restart, gate stayed locked with only the Azure crystal'
  console.log(report)
  await writeFile(folder+'browser.json',JSON.stringify(report,null,2))
}finally{await browser.close();web.close()}
