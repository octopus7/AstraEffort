import assert from 'node:assert/strict'
import {writeFile,mkdir} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {route} from './route.mjs'
import {server} from './server.mjs'
const before=process.argv.includes('--before'),phone=process.argv.includes('--phone')
const folder='.cache/evidence/',id=(before?'old-':'')+(phone?'phone-':'')+'finale'
const viewport=phone?{width:390,height:844}:{width:1280,height:720}
const web=server().listen(0,'127.0.0.1'),chrome=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
const {steps}=route(true,true,true)
const proof={version:chrome.version(),viewport,frames:steps.length,results:[],layouts:[],errors:[]}
try{
  const url='http://127.0.0.1:'+web.address().port+'/games/03/'
  const p=await chrome.newPage({viewport,hasTouch:phone,isMobile:phone})
  await mkdir(folder,{recursive:true})
  p.on('pageerror',e=>proof.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')proof.errors.push(m.text())})
  p.on('request',r=>{if(!r.url().startsWith(url))proof.errors.push(r.url())})
  await p.addInitScript(()=>{
    let queue=[],t=0
    window.requestAnimationFrame=f=>queue.push(f)
    window.tick=()=>{t=t?t+60:performance.now();const batch=queue;queue=[];for(const fn of batch)fn(t)}
  })
  const tick=()=>p.evaluate(()=>window.tick())
  const snap=async label=>{await p.evaluate(()=>document.fonts.ready);return p.screenshot({path:folder+id+'-'+label+'.png'})}
  const select=async s=>phone?p.locator(s).tap():p.locator(s).click()
  await p.goto(url)
  await tick();await p.keyboard.press('Enter')
  let previous=[]
  for(const [index,step] of steps.entries()){
    for(const b of previous)if(!step.buttons.includes(b))await p.keyboard.up(b)
    if(step.map!=null){
      if(step.resume){
        if(!before&&!phone)await p.keyboard.press('Enter')
        else await select('#more')
      }else await select('#mapBtn')
      await tick()
      assert.equal(await p.locator('#atlas').isVisible(),true)
      await select('[data-isle="'+step.map+'"]')
    }
    for(const b of step.buttons)if(!previous.includes(b))await p.keyboard.down(b)
    previous=step.buttons
    await tick()
    if(!step.events.includes('win'))continue
    const full=step.rings===8
    assert.equal(await p.locator('#cover').isVisible(),true)
    const view=await p.locator('#copy').innerText()
    assert.ok(view.includes(step.taken+' / 30')&&view.includes('Pip & Sunny'),view)
    assert.ok(view.includes(full?'Prism Wings':step.rings+' / 8'),view)
    const active=await p.evaluate(()=>document.activeElement.id)
    proof.results.push({index,taken:step.taken,rings:step.rings,active,view})
    if(!before)assert.equal(active,'more')
    const a=await snap(step.rings+'-start')
    for(let i=0;i<17;i++)await tick()
    const b=await snap(step.rings)
    if(!before)assert.ok(!a.equals(b),'static celebration')
    assert.equal(await p.locator('#copy').innerText(),view,'game time changed at finish')
  }
  for(const b of previous)await p.keyboard.up(b)
  if(!before){
    for(const [width,height] of (phone?[[320,568],[360,740],[375,667],[412,915],[480,320],[568,320],[667,375],[740,360],[844,390],[390,844]]:[[720,720],[768,1024],[1024,768],[800,600],[900,600],[1920,1080],[1280,720]])){
      await p.setViewportSize({width,height})
      await tick();await tick()
      const layout=await p.evaluate(()=>{
        const el=document.querySelector('article'),q=el.getBoundingClientRect()
        const controls=Array.from(el.querySelectorAll('button')).filter(b=>{
          const r=b.getBoundingClientRect()
          return !b.contains(document.elementFromPoint(r.x+r.width*.5,r.y+r.height*.5))||b.scrollWidth>b.clientWidth+1
        }).map(b=>b.id)
        const crest=el.querySelector('.gem').getBoundingClientRect()
        const title=el.querySelector('h2')
        return {width:innerWidth,height:innerHeight,panel:[q.x,q.y,q.width,q.height].map(Math.round),controls,
          gemTop:Math.round(crest.y),headingRows:Math.round(title.offsetHeight/parseFloat(getComputedStyle(title).lineHeight)),
          fits:q.x>=0&&q.y>=0&&q.right<=innerWidth&&q.bottom<=innerHeight&&el.scrollWidth<=el.clientWidth+1}
      })
      proof.layouts.push(layout)
      if([320,480,568,768,1024,844,900].includes(width))await snap('layout-'+width)
    }
    await select('#more');await tick()
    assert.equal(await p.locator('#ringTotal').innerText(),'8 / 8')
    assert.equal(await p.locator('#mapTotal').innerText(),'30 / 30')
    await select('#mainQuest');await tick()
    assert.equal(await p.locator('#count').textContent(),'3 / 3')
    assert.equal(await p.locator('#money').textContent(),'30')
    assert.ok(await p.locator('#hud').isVisible())
    proof.continued=true
  }
  await writeFile(folder+id+'.json',JSON.stringify(proof,null,2)+'\n')
  console.log(id,proof.results.map(r=>[r.index,r.taken,r.rings,r.active]),proof.layouts.filter(q=>!q.fits||q.controls.length),proof.continued,proof.errors)
  assert.equal(proof.results.length,3)
  assert.ok(proof.layouts.every(q=>q.fits&&!q.controls.length&&q.gemTop>=0&&q.headingRows===1))
  assert.deepEqual(proof.errors,[])
}finally{await chrome.close();web.close()}
