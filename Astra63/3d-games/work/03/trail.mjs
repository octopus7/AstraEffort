import assert from 'node:assert/strict'
import {mkdir,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {server} from './server.mjs'
import {route} from './route.mjs'

// Replay the original approach to the wheat field, then rely entirely on the
// public coin guide. Keep the WebGL canvas unmodified throughout the test.
const before=process.argv.includes('--before'),phone=process.argv.includes('--phone')
const web=server().listen(0,'127.0.0.1')
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
const errors=[],folder='.cache/evidence/',prefix=before?'old-':phone?'phone-':''
await mkdir(folder,{recursive:true})
try {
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
  const stop=async n=>{for(let i=0;i<n;i++)await tick()}
  const snap=async name=>{
    await page.evaluate(()=>document.fonts.ready)
    await page.screenshot({path:folder+prefix+name+'.png'})
  }
  const status=()=>page.evaluate(()=>['money','event','quest','marker','hint'].map(id=>{
    const node=document.getElementById(id)
    return node.hidden?'':node.textContent
  }))
  await tick()
  await page.keyboard.press('Enter')
  let prev=[]
  const {steps}=route(true)
  for(const [index,step] of steps.entries()){
    for(const b of prev)if(!step.buttons.includes(b))await page.keyboard.up(b)
    for(const b of step.buttons)if(!prev.includes(b))await page.keyboard.down(b)
    prev=step.buttons
    if(index===359)await page.keyboard.press('c')
    await tick()
    if(index===408)break
  }
  for(const b of prev)await page.keyboard.up(b)
  await stop(6)
  const entry=await status()
  assert.equal(entry[0],'17')
  await snap('field')
  await page.keyboard.press('f');await stop(16)
  await snap('mill-facing')
  const facing=await status()
  const log=[entry,facing]
  const cd=phone?await page.context().newCDPSession(page):null
  const hold=async(down)=>{
    if(!phone)return down?page.keyboard.down(before?'w':'f'):page.keyboard.up(before?'w':'f')
    const r=down?await page.locator('#marker').boundingBox():null
    await cd.send('Input.dispatchTouchEvent',{type:down?'touchStart':'touchEnd',touchPoints:down?[{x:r.x+r.width/2,y:r.y+r.height/2}]:[]})
  }
  for(let round=0;round<(before?1:2);round++){
    await hold(true)
    for(let j=0;j<37;j++){
      await tick()
      if([10,16,22,36].includes(j)){
        await snap('bend-'+round+'-'+j)
        log.push(await status())
      }
    }
    await hold(false)
    await stop(3)
    const result=await status()
    console.log(round,result)
    if(!before)assert.equal(result[0],String(18+round))
  }
  await snap('trail-end')
  if(!before)assert.ok(await page.locator('#friendTask').isHidden())
  assert.deepEqual(errors,[])
  console.log(log)
  await writeFile(folder+prefix+'trail.json',JSON.stringify({log,errors},null,2))
}finally{await browser.close();web.close()}
