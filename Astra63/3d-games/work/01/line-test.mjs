import {chromium} from 'playwright-core'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {serve} from './server.mjs'

const dir='review/round-'+(process.argv[2]||'current')
const baseline=process.argv[3]==='before'
mkdirSync(dir,{recursive:true})
const info={utc:new Date().toISOString(),errors:[]}
const server=await serve()
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try{
  const p=await browser.newPage({viewport:{width:1280,height:720}})
  p.on('pageerror',e=>info.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')info.errors.push(m.text())})
  await p.addInitScript(()=>{
    let frame,now
    window.requestAnimationFrame=f=>{frame=f;return 1}
    window.advance=n=>{
      if(!now){now=performance.now();frame(now)}
      for(let i=0;i<n;i++){now+=100;frame(now)}
    }
  })
  await p.goto(server.url)
  await p.evaluate(()=>document.fonts.ready)
  const tick=n=>p.evaluate(n=>window.advance(n),n)
  const shot=file=>p.screenshot({path:dir+'/'+(baseline?'before-':'')+file+'.png'})
  async function read(){
    return p.evaluate(()=>({
      elapsed:document.getElementById('elapsed').textContent,
      kph:Number(document.getElementById('kph').textContent),
      callout:document.getElementById('driftState')?.textContent||''
    }))
  }
  await tick(1)
  for(const variant of ['straight','turn','drift']){
    await p.keyboard.press(variant==='straight'?'Enter':'KeyR')
    await p.keyboard.down('ArrowUp')
    await tick(70)
    const entry=await read()
    if(variant!=='straight')await p.keyboard.down('ArrowRight')
    if(variant==='drift')await p.keyboard.down('Space')
    await tick(5)
    const apex=await read()
    if(variant==='drift')await shot('slide')
    await tick(1)
    await p.keyboard.up('ArrowRight')
    await p.keyboard.up('Space')
    await tick(4)
    const exit=await read()
    if(variant==='drift')await shot('burst')
    await tick(6)
    const clear=await read()
    await tick(10)
    const later=await read()
    info[variant]={entry,apex,exit,clear,later}
    await p.keyboard.up('ArrowUp')
  }
  assert.deepEqual(info.errors,[])
  if(!baseline){
    // Re-enter the first turn. Coast briefly at release, then ask for thrust
    // and cancel it with a brake input before its normal end.
    await p.keyboard.press('KeyR')
    await p.keyboard.down('ArrowUp')
    await tick(70)
    await p.keyboard.down('ArrowRight');await p.keyboard.down('Space')
    const mark=async(n,name)=>{
      await tick(n)
      const frame=await read()
      frame.accent=await p.locator('#speed').evaluate(el=>getComputedStyle(el).getPropertyValue('--accent').trim())
      await shot('boost-'+name)
      return frame
    }
    const charging=await mark(3,'charging')
    const release=await mark(3,'ready')
    await p.keyboard.up('ArrowRight');await p.keyboard.up('Space');await p.keyboard.up('ArrowUp')
    const coast=await mark(1,'coast')
    await p.keyboard.down('ArrowUp')
    const throttle=await mark(4,'throttle')
    await p.keyboard.up('ArrowUp');await p.keyboard.down('ArrowDown')
    const brake=await mark(1,'brake')
    await p.keyboard.up('ArrowDown')
    info.phases={charging,release,coast,throttle,brake}
    assert.equal(charging.callout,'Drift')
    assert.equal(release.callout,'Release')
    assert.equal(coast.callout,'Accelerate')
    assert.equal(throttle.callout,'Boost')
    assert(throttle.kph>brake.kph&&!['Boost','Accelerate','Release'].includes(brake.callout))
    assert.equal(new Set([charging.accent,release.accent,throttle.accent]).size,3)
    assert.match(info.drift.apex.callout,/release/i)
    assert.match(info.drift.exit.callout,/boost/i)
    assert.equal(info.drift.later.callout,'')
    assert(info.drift.clear.kph>info.turn.clear.kph)
    assert(info.straight.clear.kph<info.turn.clear.kph)
    assert.equal(info.straight.clear.callout,'Off track')
    const mobile=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true})
    mobile.on('pageerror',e=>info.errors.push(e.message))
    mobile.on('console',m=>{if(m.type()==='error')info.errors.push(m.text())})
    await mobile.addInitScript(()=>{
      let frame,last
      window.requestAnimationFrame=fn=>{frame=fn;return 1}
      window.tick=n=>{
        if(!last){last=performance.now();frame(last)}
        for(let i=0;i<n;i++){last+=100;frame(last)}
      }
    })
    await mobile.goto(server.url)
    await mobile.evaluate(()=>{window.tick(1);document.getElementById('start').click();window.tick(1)})
    const driver=await mobile.context().newCDPSession(mobile)
    const touch=(type,...points)=>driver.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints:points})
    const [gas,drift,right]=await mobile.evaluate(()=>['up','hand','right'].map((key,i)=>{
      const b=document.querySelector('[data-key="'+key+'"]').getBoundingClientRect()
      return {x:b.x+b.width*.5,y:b.y+b.height*.5,id:i===2?1:0}
    }))
    const contact=key=>mobile.waitForFunction(key=>document.querySelector('[data-key="'+key+'"]').classList.contains('active'),key,{polling:8,timeout:1500})
    await touch('Start',gas)
    await contact('up')
    await mobile.evaluate(()=>window.tick(69))
    await touch('Start',gas,right)
    await touch('Move',drift,right)
    await contact('hand')
    await mobile.evaluate(()=>window.tick(5))
    info.touchSlide=await mobile.textContent('#driftState')
    assert.equal(info.touchSlide,'Release')
    await mobile.screenshot({path:dir+'/touch-slide.png'})
    await mobile.evaluate(()=>window.tick(1))
    await touch('Move',gas,right)
    await contact('up')
    await mobile.evaluate(()=>window.tick(1))
    info.touchExit=await mobile.textContent('#driftState')
    assert.equal(info.touchExit,'Boost')
    await mobile.screenshot({path:dir+'/touch-burst.png'})
    await touch('End')
    await mobile.close()
    assert.deepEqual(info.errors,[])
  }
  writeFileSync(dir+'/'+(baseline?'line-before':'line')+'.json',JSON.stringify(info,null,2))
}finally{console.log(JSON.stringify(info));await browser.close();server.close()}
