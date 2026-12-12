import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {server} from './server.mjs'
import {writeFile} from 'node:fs/promises'
const web=server().listen(0,'127.0.0.1')
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
const page=await browser.newPage({viewport:{width:320,height:568},hasTouch:true,isMobile:true})
const report={version:browser.version(),layouts:[],errors:[],taps:0}
const out='.cache/evidence/ring-layout'
page.on('pageerror',e=>report.errors.push(e.message))
page.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())})
const tick=()=>page.evaluate(()=>window.step())
async function tap(sel){
  const r=await page.locator(sel).boundingBox()
  assert.ok(r,sel)
  await page.touchscreen.tap(r.x+r.width/2,r.y+r.height/2)
  await tick()
}
try{
  await page.addInitScript(()=>{
    let q=[],now=0
    window.requestAnimationFrame=f=>q.push(f)
    window.step=()=>{now=now?now+60:performance.now();const a=q;q=[];for(const f of a)f(now)}
  })
  await page.goto('http://127.0.0.1:'+web.address().port+'/games/03/')
  await tick();await tap('#play');await tap('#mapBtn')
  for(const [width,height] of [[320,568],[360,740],[390,844],[412,915],[480,853],[568,320],[740,360],[844,390],[1024,768],[1280,720]]){
    await page.setViewportSize({width,height})
    await page.evaluate(()=>document.fonts.ready)
    await tick()
    const result={width,height,taps:[],overlap:[]}
    report.layouts.push(result)
    for(let i=0;i<8;i++){
      await tap('[data-ring="'+i+'"]')
      assert.ok(await page.locator('#hud').isVisible(),'failed tap '+width+' x '+height+' #'+i)
      await tap('#mapBtn')
      assert.equal(await page.locator('.goal').getAttribute('data-ring'),String(i))
      report.taps++
      result.taps.push(i)
      const issues=await page.evaluate(()=>{
        const rect=n=>n.getBoundingClientRect()
        const goal=rect(document.querySelector('.goal i')),footer=rect(document.querySelector('#atlas footer'))
        const errors=[]
        if(document.querySelector('#atlas').scrollWidth>innerWidth+1)errors.push('overflow')
        for(const n of document.querySelectorAll('.isle,.pin:not(.goal) i,#closeMap,#huntRings,#mainQuest')){
          const b=rect(n)
          if(n.matches('.isle')&&b.bottom+2>footer.top)errors.push('footer/'+n.dataset.isle)
          if(goal.right>b.left&&goal.left<b.right&&goal.bottom>b.top&&goal.top<b.bottom)errors.push(n.parentElement.dataset.ring??n.dataset.isle??n.id)
        }
        return errors
      })
      if(issues.length)result.overlap.push({i,issues})
      if([320,390,568,1024].includes(width)&&[0,1,4,6].includes(i))await page.screenshot({path:out+'-'+width+'-'+i+'.png'})
    }
  }
  console.log(report.taps,JSON.stringify(report.layouts.filter(x=>x.overlap.length)),report.errors)
  assert.equal(report.taps,80)
  assert.ok(report.layouts.every(x=>!x.overlap.length))
  assert.deepEqual(report.errors,[])
}finally{
  await writeFile(out+'.json',JSON.stringify(report,null,2))
  await browser.close();web.close()
}
