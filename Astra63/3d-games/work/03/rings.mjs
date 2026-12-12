import assert from 'node:assert/strict'
import {writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {server} from './server.mjs'
import {route} from './route.mjs'
const phone=process.argv.includes('--phone'),fresh=process.argv.includes('--auto')
const id=(phone?'phone-':'')+(fresh?'auto':'pins'),folder='.cache/evidence/'+id
const web=server().listen(0,'127.0.0.1')
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
const viewport=phone?{width:390,height:844}:{width:1280,height:720}
const log={browser:browser.version(),viewport,flights:[],errors:[]}
const page=await browser.newPage({viewport,isMobile:phone,hasTouch:phone})
const dev=await page.context().newCDPSession(page)
const url='http://127.0.0.1:'+web.address().port+'/games/03/'
page.on('request',r=>{if(!r.url().startsWith(url))log.errors.push(r.url())})
page.on('pageerror',e=>log.errors.push(e.message))
page.on('console',m=>{if(m.type()==='error')log.errors.push(m.text())})
const tick=async(n=1)=>page.evaluate(n=>{for(let j=0;j<n;j++)window.step()},n)
const snap=async label=>{await page.evaluate(()=>document.fonts.ready);await page.screenshot({path:folder+'-'+label+'.png'})}
const read=s=>page.locator(s).innerText({timeout:2000})
const hit=async(x,y)=>phone?page.touchscreen.tap(x,y):page.mouse.click(x,y)
async function centre(sel){
  const rect=await page.locator(sel).boundingBox()
  assert.ok(rect,'Missing '+sel)
  const x=rect.x+rect.width/2,y=rect.y+rect.height/2
  const live=await page.evaluate(({sel,x,y})=>document.querySelector(sel).contains(document.elementFromPoint(x,y)),{sel,x,y})
  assert.ok(live,'Obscured '+sel)
  return {x,y}
}
async function select(sel){
  const {x,y}=await centre(sel)
  await hit(x,y)
  await tick()
}
async function touch(type,pt){
  await dev.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints:pt?[{id:2,...pt}]:[]})
}
async function open(){
  if(phone)await select('#mapBtn')
  else {await page.keyboard.press('Tab');await tick()}
  assert.ok(await page.locator('#atlas').isVisible())
}
async function advance(toFlying){
  const count=await page.evaluate(flag=>{
    for(let j=1;j<=120;j++){
      window.step()
      if(document.querySelector('#quest').classList.contains('flying')===flag)return j
    }
    return 0
  },toFlying)
  assert.ok(count,'Did not '+(toFlying?'launch':'land')+' from '+await read('#quest'))
  return count
}
try{
  await page.addInitScript(()=>{
    let queue=[],now=0
    window.requestAnimationFrame=f=>queue.push(f)
    window.step=()=>{now=now?now+60:performance.now();const a=queue;queue=[];for(const cb of a)cb(now)}
  })
  await page.goto(url);await tick()
  await page.keyboard.press('Enter')
  if(!fresh){
    // Reach the same 30-coin state and map position as the old atlas capture.
    let prev=[]
    const {steps}=route(true,true)
    for(const step of steps.slice(0,977)){
      for(const k of prev)if(!step.buttons.includes(k))await page.keyboard.up(k)
      if(step.map!=null){
        if(step.resume)await select('#more')
        else await open()
        const r=await centre('[data-isle="'+step.map+'"]')
        await hit(r.x,r.y)
      }
      for(const k of step.buttons)if(!prev.includes(k))await page.keyboard.down(k)
      prev=step.buttons
      await tick()
    }
    for(const k of prev)await page.keyboard.up(k)
    assert.equal(await read('#money'),'30')
    await open()
    await snap('map')
    // This was the middle of the painted ring before the change.
    await hit(viewport.width*.337,viewport.height*.497);await tick()
    log.direct=await read('#quest')
    assert.match(log.direct,/Rings 0 \/ 8.*Blossom Grove/)
    await open()
    await select('[data-ring="4"]')
    await tick(24)
    log.remote=await read('#quest')
    assert.match(log.remote,/Via Goldleaf Mill/)
    await snap('trail')
    await open()
    assert.equal(await page.locator('.pin.route').count(),2)
    assert.equal(await page.locator('.pin.goal').getAttribute('data-ring'),'4')
    await snap('transfer')
    await page.reload();await tick();await select('#play');await tick(45)
    log.reloaded=await read('#quest')
    assert.equal(log.reloaded,log.remote)
    await open()
    await select('#mainQuest');await tick()
    assert.ok(!/Rings/.test(await read('#quest')))
    log.cleared=true
    await open();await select('[data-ring="4"]')
  }else{
    await tick(4);await open()
    await select('#huntRings')
  }
  let n=0
  for(let j=0;j<15&&n<8;j++){
    await tick(42)
    const target=await read('#quest')
    assert.match(target,/Rings /)
    if(j===0||j===2)await snap('pad-'+j)
    if(phone)await touch('Start',await centre('#marker'))
    else await page.keyboard.down('f')
    const walk=await advance(true)
    if(phone)await touch('End')
    else await page.keyboard.up('f')
    await tick(4)
    const name=await read('#quest'),dir=await read('#hint')
    const missed=!fresh&&j===1
    const steer=!missed&&/Wind Ring/.test(dir)
    if(steer){
      const left=/Hold A|Steer left/.test(dir)
      if(phone){
        const pt=await centre('#pad')
        await touch('Start',pt)
        await touch('Move',{x:pt.x+(left?-39:39),y:pt.y})
      }else await page.keyboard.down(left?'a':'d')
      await tick(6)
      if(phone)await touch('End')
      else await page.keyboard.up(left?'a':'d')
      n++
    }
    const land=await advance(false)
    if(missed){
      log.missNotice=await read('#event')
      assert.ok(await page.locator('#event').isVisible())
      assert.match(log.missNotice,/Ring missed/)
      await snap('retry')
    }
    const island=await read('#marker')
    log.flights.push({target,walk,name,dir,missed,steer,n,land,island})
    if(j===2&&!fresh){
      assert.equal(log.flights[1].name,'Crownspire')
      assert.equal(name,'Goldleaf Mill')
      assert.notEqual(dir,log.flights[1].dir)
    }
    await open()
    assert.equal(await read('#ringTotal'),n+' / 8')
    assert.equal(await page.locator('.pin:disabled').count(),n)
    if(missed||n===4||n===7||n===8)await snap(missed?'miss':'map-'+n)
    if(n===8){
      assert.equal(await page.locator('#huntRings').isVisible(),false)
      assert.match(await read('#atlas footer span'),/Prism Wings/)
    }
    await select('#closeMap')
  }
  assert.equal(n,8)
  if(fresh)assert.equal(log.flights.length,9)
  if(!fresh)assert.equal(await read('#money'),'30')
  await tick(60)
  log.after=await read('#quest')
  assert.ok(!log.after.includes('Rings'))
  assert.deepEqual(log.errors,[])
  console.log(id,log.direct,log.remote,log.reloaded,log.flights.map(f=>f.name+' '+f.n),log.after,log.errors)
}catch(e){
  await snap('failure')
  console.log(log)
  throw e
}finally{
  await writeFile(folder+'.json',JSON.stringify(log,null,2))
  await browser.close();web.close()
}
