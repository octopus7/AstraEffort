import assert from 'node:assert/strict'
import {mkdir,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {server} from './server.mjs'
import {windRoute} from './wind-route.mjs'
const before=process.argv.includes('--before'),phone=process.argv.includes('--phone')
const folder='.cache/evidence/',id=(before?'old-':'')+(phone?'phone-':'')+'arrival'
const viewport=phone?{width:390,height:844}:{width:1280,height:720}
const web=server().listen(0,'127.0.0.1'),browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
const proof={browser:browser.version(),viewport,landings:[],views:{},errors:[]}
try{
  const url='http://127.0.0.1:'+web.address().port+'/games/03/'
  const page=await browser.newPage({viewport,isMobile:phone,hasTouch:phone})
  await mkdir(folder,{recursive:true})
  page.on('pageerror',e=>proof.errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')proof.errors.push(m.text())})
  page.on('request',r=>{if(!r.url().startsWith(url))proof.errors.push(r.url())})
  await page.addInitScript(()=>{
    let queue=[],t=0
    window.requestAnimationFrame=f=>queue.push(f)
    window.step=()=>{t=t?t+60:performance.now();const batch=queue;queue=[];for(const cb of batch)cb(t)}
  })
  await page.goto(url);await page.evaluate(()=>document.fonts.ready)
  const tick=()=>page.evaluate(()=>window.step())
  await tick();await page.keyboard.press('Enter')
  const steps=windRoute()
  let prev=[]
  for(const [index,step] of steps.entries()){
    for(const b of prev)if(!step.keys.includes(b))await page.keyboard.up(b)
    for(const b of step.keys)if(!prev.includes(b))await page.keyboard.down(b)
    prev=step.keys
    await tick()
    if(step.events.includes('land'))proof.landings.push([index,steps[index-1].from,step.from])
    else if(![151,153,161,208,213,215,216,217,221,228,230,236,376,489].includes(index))continue
    const png=await page.screenshot({path:folder+id+'-'+index+'.png'})
    // Measure the fraction of dark green pixels in a central crop of the PNG.
    // The crop stays fixed across builds. Only original Chrome images are saved.
    const sample=await page.evaluate(async src=>{
      const img=new Image();img.src=src;await img.decode()
      const c=document.createElement('canvas'),w=c.width=img.width,h=c.height=img.height
      const ctx=c.getContext('2d');ctx.drawImage(img,0,0)
      const half=Math.round(Math.min(w*.31,h*.16))
      const {data}=ctx.getImageData(w*.5-half,h*.18,half*2,h*.53)
      let green=0,red=0
      for(let i=0;i<data.length;i+=4){
        const r=data[i],g=data[i+1],b=data[i+2]
        if(g>1.35*r&&g>b*1.15&&g>=75&&g<198)green++
        if(r>158&&r>g*2&&b<105)red++
      }
      const percent=n=>+(n*400/data.length).toFixed(2)
      return {green:percent(green),red:percent(red),marker:document.querySelector('#marker').textContent}
    },'data:image/png;base64,'+png.toString('base64'))
    proof.views[index]=sample
    if(step.rings===4&&step.events.includes('land'))assert.match(await page.locator('#event').innerText(),/4 \/ 8/)
  }
  await writeFile(folder+id+'.json',JSON.stringify(proof,null,2)+'\n')
  console.log(id,proof.landings.map(([n])=>[n,proof.views[n].green]),'approach',proof.views[216],proof.views[218])
  assert.equal(proof.landings.length,12);assert.deepEqual(proof.errors,[])
  if(!before)for(const k of [215,216,217,218,221,228,230]){
    assert.ok(proof.views[k].green<12,'pine obstructs view at '+k)
    assert.ok(proof.views[k].red>1,'traveler occluded at '+k)
  }
}finally{await browser.close();web.close()}
