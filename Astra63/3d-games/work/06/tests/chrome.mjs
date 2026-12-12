import {strict as assert} from 'node:assert'
import {launch,shot} from './browser.mjs'
import {Clockwork} from '../src/engine.js'
import {levels} from '../src/levels.js'
import {target,solutions} from './paths.mjs'
import {live} from './live.mjs'

// Drive the release with real browser clicks. Only requestAnimationFrame is
// stepped so a screenshot or a slow test host cannot consume a recording.
// No level unlocks, position injection, injected solutions or game APIs.
const {open,url,close,errors}=await launch()
const mobile=process.argv.includes('--touch')
const realtime=process.argv.includes('--live')
try {
  const page=await open(...(mobile?[390,844,true]:[]))
  await page.addInitScript(()=>{
    let now=100,queue=[]
    window.requestAnimationFrame=fn=>queue.push(fn)
    window.advance=ticks=>{
      do {
        const batch=queue
        queue=[]
        const step=Math.min(ticks,9)
        ticks-=step;now+=1000*step/60
        for(const fn of batch)fn(now)
      }while(ticks>0)
    }
  })
  const advance=async ticks=>{
    return page.evaluate(n=>window.advance(n),ticks)
  }
  const prefix=mobile?'phone-':'desk-'
  async function snap(name){
    await shot(page,prefix+name)
  }
  async function click(which) {
    const rect=await page.locator(which).boundingBox()
    assert(rect,'missing '+which)
    const [x,y]=[rect.x+rect.width/2,rect.y+rect.height/2]
    const hit=await page.evaluate(([x,y,which])=>document.elementFromPoint(x,y)?.closest(which)!=null,[x,y,which])
    assert(hit,'occluded '+which+' '+[x,y])
    if(mobile)await page.touchscreen.tap(x,y)
    else await page.mouse.click(x,y)
    await advance(0)
  }
  const read=selector=>page.locator(selector).textContent()
  await page.goto(url)
  await page.evaluate(()=>document.fonts.ready)
  await advance(0)
  assert(!await page.locator('#error').isVisible())
  await snap('title')
  await click('#start')
  const gpu=await page.locator('canvas:visible').evaluate(c=>{
    const gl=c.getContext('webgl2')
    return [c.width,c.height,gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)]
  })
  console.log('canvas',gpu)
  assert(gpu[0]>300&&gpu[1]>=200)
  const text=()=>page.locator('#tip').innerText()
  for(let i=0;i<levels.length;i++) {
    const level=levels[i],game=new Clockwork(level)
    if(mobile && i>0) {
      const viewport=i%2?{width:844,height:390}:{width:390,height:844}
      await page.setViewportSize(viewport)
      await page.waitForFunction(w=>innerWidth===w,viewport.width,{polling:15})
      await page.waitForTimeout(65)
      await advance(0)
    }
    assert.equal(await read('#levelTitle'),level.name)
    if([0,1,3,4,6,8,10,12,14,16,18,19].includes(i))await snap('start'+(i+1))
    if(i===0) {
      await click('#help');await click('#resume')
      await click('#pause');await click('#levels');await click('#close')
      if(!mobile) {
        await page.keyboard.press('ArrowRight');await advance(35)
        assert.equal(await page.locator('#sync').isDisabled(),false)
        await page.keyboard.press('Space');await advance(1)
      }
    }
    if(i===1) {
      // Verify cancellation, erasing a previous echo and the exact ten-second cap.
      await click('#record');await click('#undo')
      await click('#record')
      await click('.lever');await advance(604)
      assert.equal(await page.locator('#echoes .on').count(),1)
      await click('#undo')
      assert.equal(await page.locator('#echoes .on').count(),0)
    }
    for(const [take,run] of solutions[i].entries()) {
      const rec=take<solutions[i].length-1
      if(rec) {
        await click('#record');game.record()
      }
      for(const ch of run) {
        const dest=target(level,ch)
        await click('[data-target="'+dest.key+'"]')
        game.go(dest)
        let ticks=0
        while(game.player.node!==dest&&ticks<2000){game.step();ticks++}
        if([1,3,6,9,11,12,15,16,18,19].includes(i)&&!rec&&dest.type==='gear'&&ticks>=90) {
          const delta=Math.min(ticks-25,Math.round(ticks*.84))
          await advance(delta)
          await snap('play'+(i+1))
          await advance(ticks-delta)
        } else await advance(ticks)
        if(i===1&&rec)await snap('record')
        if(!rec&&dest.type==='gear')assert.equal(await read('#gears'),game.bag.size+' / '+level.gears.length,'pick up in '+level.name)
      }
      if(rec) {
        game.record();await click('#record')
        assert.equal(await page.locator('#echoes .on').count(),game.archive.length,'archive '+level.name)
        if(i===1) {
          await page.reload();await advance(0)
          assert.match(await read('#startText'),/Continue/)
          await click('#start')
          assert.equal(await page.locator('#echoes .on').count(),1)
        }
      }
    }
    let extra=0
    while(!game.won&&extra<1200){game.step();extra++}
    await advance(extra+68)
    if(i===levels.length-1) {
      await snap('seat')
      await advance(193)
      await snap('bell')
      await advance(165)
      assert(await page.locator('#ending').isVisible(),'ending')
      await snap('end')
      await click('#home')
      await click('#select')
      assert.equal(await page.locator('#grid .done').count(),20)
      await snap('all')
    } else {
      if(!await page.locator('#next').isVisible()) {
        await snap('failed')
        throw Error('not complete '+level.name+' '+await text())
      }
      if(i===0)await snap('cleared')
      await click('#next')
    }
    assert.deepEqual(errors,[])
    console.log('Chrome OK',i+1,level.name)
  }
  console.log('All 20 chambers completed via the published page',mobile?'touch':'desktop')
  if(realtime)await live(page,url,mobile,errors)
}finally{await close()}
