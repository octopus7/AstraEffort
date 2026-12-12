import assert from 'node:assert/strict'
import {mkdir,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {server} from './server.mjs'
import {route} from './route.mjs'
const web=server().listen(0,'127.0.0.1')
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
const errors=[],folder='.cache/evidence/'
await mkdir(folder,{recursive:true})
try {
  const phone=process.argv.includes('--phone')
  const prefix=phone?'phone-':''
  const page=await browser.newPage(phone?{viewport:{width:390,height:844},isMobile:true,hasTouch:true}:{viewport:{width:1280,height:720}})
  page.on('pageerror',e=>errors.push(e.message))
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
    if(process.argv.includes('--brief'))return
    await page.evaluate(()=>document.fonts.ready)
    await page.screenshot({path:folder+prefix+name+'.png'})
  }
  await tick()
  await page.keyboard.press('Enter')
  const {steps}=route(true)
  const shots={103:'west',120:'orchard',173:'coins-west',230:'pip',252:'return-flight',325:'east',348:'mill',425:'coins-east',478:'sunny',508:'companions',543:'explorer-end'}
  const party=[],tracking=[]
  let prev=[]
  for(const [index,step] of steps.entries()){
    for(const b of prev)if(!step.buttons.includes(b))await page.keyboard.up(b)
    for(const b of step.buttons)if(!prev.includes(b))await page.keyboard.down(b)
    prev=step.buttons
    if(phone&&(index===142||index===359)){
      const r=await page.locator('#friendTask').boundingBox()
      await page.touchscreen.tap(r.x+r.width*.5,r.y+r.height*.5)
    }else if(index===142)await page.keyboard.press('c')
    else if(index===359){
      const r=await page.locator('#friendTask').boundingBox()
      await page.mouse.click(r.x+r.width*.5,r.y+r.height*.5)
    }
    await tick()
    if([142,359].includes(index)){
      assert.equal(await page.locator('#friendTask').getAttribute('aria-pressed'),'true')
      assert.equal(await page.locator('#localCoins').textContent(),'1 / 7')
      const target=await page.locator('#marker').textContent()
      assert.match(target,/Coin/)
      tracking.push({index,target,method:phone?'tap':index===142?'keyboard':'pointer'})
    }
    if(step.events.includes('friend')){
      const message=await page.locator('#event').innerText()
      assert.equal(message,(step.island===2?'Pip':'Sunny')+' joined! · '+(phone?'Tap coins':'B')+' to fetch')
      assert.ok(await page.locator('#friendTask').isHidden())
      party.push({index,message})
    }
    if(shots[index])await snap(shots[index])
    if(step.events.includes('coin'))assert.equal(await page.locator('#money').textContent(),String(step.taken))
  }
  assert.equal(await page.locator('#heading').textContent(),'Crownspire Awakes!')
  assert.equal(await page.locator('#money').textContent(),'19')
  assert.match(await page.locator('#copy').innerText(),/Pip & Sunny/)
  assert.equal(party.length,2)
  for(const b of prev)await page.keyboard.up(b)
  await page.locator('#resume').click()
  await page.locator('#reset0').click()
  await page.locator('#resume').click()
  await tick()
  assert.equal(await page.locator('#money').textContent(),'0')
  assert.ok(await page.locator('#friendTask').isHidden())
  assert.deepEqual(errors,[])
  const result={frames:steps.length,tracking,party,finish:steps.at(-1),reset:true,errors}
  await writeFile(folder+prefix+'explore.json',JSON.stringify(result,null,2))
  console.log(result)
}finally{await browser.close();web.close()}
