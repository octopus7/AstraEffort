import assert from 'node:assert/strict'
import {mkdir,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {server} from './server.mjs'
import {windRoute} from './wind-route.mjs'
const phone=process.argv.includes('--phone')
const before=process.argv.includes('--before')
const dir='.cache/evidence/',id=(before?'old-':'')+(phone?'phone-wind':'wind')
const steps=windRoute(),web=server().listen(0,'127.0.0.1')
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
const proof={browser:browser.version(),input:phone?'Touch joystick on first approach and all ring maneuvers, keys between pads':'keyboard',frames:steps.length,hits:[],flights:0,errors:[]}
try{
  const url='http://127.0.0.1:'+web.address().port+'/games/03/'
  const page=await browser.newPage({viewport:phone?{width:390,height:844}:{width:1280,height:720},hasTouch:phone,isMobile:phone})
  const dev=await page.context().newCDPSession(page)
  page.on('pageerror',e=>proof.errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')proof.errors.push(m.text())})
  page.on('request',r=>{if(!r.url().startsWith(url))proof.errors.push(r.url())})
  await mkdir(dir,{recursive:true})
  await page.addInitScript(()=>{
    let queue=[],t=0
    window.requestAnimationFrame=f=>queue.push(f)
    window.step=()=>{t=t?t+60:performance.now();const f=queue;queue=[];for(const cb of f)cb(t)}
  })
  const tick=()=>page.evaluate(()=>window.step())
  const snap=async label=>{if(!process.argv.includes('--brief')){await page.evaluate(()=>document.fonts.ready);await page.screenshot({path:dir+id+'-'+label+'.png'})}}
  const select=async s=>{
    const node=page.locator(s)
    if(!phone)return node.click()
    const rect=await node.boundingBox()
    assert.ok(rect,s)
    await dev.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{id:1,x:rect.x+rect.width*.5,y:rect.y+rect.height*.5}]})
    await dev.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
  }
  const atlas=async(expected,label)=>{
    await select('#mapBtn')
    await page.locator('#ringTotal').waitFor({state:'visible',timeout:1800})
    await tick()
    const total=await page.locator('#ringTotal').innerText()
    assert.equal(total,expected+' / 8')
    await snap(label)
    await select('#closeMap')
    await page.locator('#hud').waitFor({state:'visible',timeout:1800})
    await tick()
  }
  await page.goto(url);await tick()
  await select('#play')
  await page.locator('#hud').waitFor({state:'visible',timeout:1800})
  const pad=await page.locator('#pad').boundingBox()
  const touch=(type,x=0,y=0)=>dev.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[
    {id:1,x:pad.x+pad.width*(.5+x*.444),y:pad.y+pad.height*(.5+y*.444)}
  ]})
  let prev=[],press='',prism=false,ready=false
  proof.guide=[]
  for(const [index,step] of steps.entries()){
    const {keys,events,phase,rings}=step
    const stick=phone&&(phase>.18&&phase<.85||index<=32)?keys[0]||'':''
    const buttons=stick?[]:keys
    for(const b of prev)if(!buttons.includes(b))await page.keyboard.up(b)
    for(const b of buttons)if(!prev.includes(b))await page.keyboard.down(b)
    if(stick!==press){
      if(press)await touch('touchEnd')
      if(stick){
        await touch('touchStart')
        await touch('touchMove',stick==='a'?-1:stick==='d'?1:0,stick==='w'?-1:0)
      }
      press=stick
    }
    prev=buttons
    await tick()
    if(events.includes('launch'))ready=false
    if(phase>0&&phase<.71){
      const response=await page.evaluate(()=>{
        const h=document.querySelector('#hint')
        return {aligned:h.classList.contains('aligned'),text:h.innerText}
      })
      if(index<=46)proof.guide.push({index,...response})
      if(response.aligned)ready=true
    }
    if([35,37,47,48,50].includes(index))await snap('arc-'+index)
    if(events.includes('land'))proof.flights++
    if(index===31)await snap('prompt')
    if(index===37)assert.match(await page.locator('#hint').innerText(),phone?/Steer left/:/Hold A/)
    if(index===41)await snap('bank')
    if(index===44)await snap('pass')
    if(events.includes('ring')){
      const text=await page.locator('#event').innerText()
      assert.ok(await page.locator('#event').isVisible(),'no hit at '+index)
      assert.ok(rings===8?text.includes('Prism Wings'):text.includes(rings+' / 8'),text)
      proof.hits.push({index,from:step.from,to:step.to,text,ready})
      if(!before){
        assert.ok(ready,'no alignment seen before ring '+rings)
        assert.ok(await page.locator('#event.caught').isVisible())
      }
      if(rings===1||rings===8)await snap('caught-'+rings)
    }
    if(rings===8&&step.from===0&&!prism&&phase>.43&&phase<.6){
      assert.equal(await page.locator('#hint').isVisible(),false)
      assert.equal(await page.locator('#quest').innerText(),'Sunwell Ruins')
      await snap('prism');prism=true
    }
    if(rings===4&&events.includes('land')&&step.to==null&&!proof.midpoint){
      await atlas(4,'half');proof.midpoint=true
    }
  }
  assert.equal(proof.flights,12)
  assert.equal(proof.hits.length,8)
  assert.ok(prism)
  await atlas(8,'full')
  await page.reload();await tick()
  assert.equal(await page.locator('#playText').innerText(),'Continue')
  await select('#play');await tick()
  await atlas(8,'resume')
  proof.reloaded=8
  await select('#pauseBtn');await select('#back');await select('#newGame');await select('#reset0');await select('#resume')
  await tick();await atlas(0,'empty')
  proof.reset=0
  assert.deepEqual(proof.errors,[])
  await writeFile(dir+id+'.json',JSON.stringify(proof,null,2)+'\n')
  console.log(proof)
}finally{await browser.close();web.close()}
