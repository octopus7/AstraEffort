import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
import {chromium} from 'playwright-core'
import {serve} from './server.mjs'
import {paints} from './src/paints.js'
import {pixels} from './png-reader.mjs'

const dir='review/round-'+(process.argv[2]||'current')
mkdirSync(dir,{recursive:true})
const report={utc:new Date().toISOString(),styles:[],layouts:[],errors:[]}
const server=await serve()
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try{
  const watch=p=>{
    p.on('pageerror',e=>report.errors.push(e.message))
    p.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())})
  }
  const p=await browser.newPage({viewport:{width:1280,height:720}})
  watch(p)
  await p.addInitScript(()=>{
    let cb,now
    window.requestAnimationFrame=f=>{cb=f;return 1}
    window.tick=n=>{
      if(!now){now=performance.now();cb(now)}
      if(!n)cb(now)
      for(let i=0;i<n;i++){now+=100;cb(now)}
    }
  })
  const tick=n=>p.evaluate(n=>window.tick(n),n)
  const open=async()=>{
    await p.goto(server.url);await p.evaluate(()=>document.fonts.ready);await tick(1)
  }
  const check=async(p,i)=>{
    const name=paints[i].slice(0,2).join(' ')
    assert.equal(await p.textContent('#paintName'),name)
    assert.equal(await p.locator('#paints button[aria-pressed=true]').count(),1)
    assert.equal(await p.getAttribute('#paints button[aria-pressed=true]','aria-label'),name)
  }
  const shot=(p,name)=>p.screenshot({path:dir+'/paint-'+name+'.png'})
  const hit=async(p,i,touch=false)=>{
    const box=await p.locator('#paints button').nth(i).boundingBox()
    const x=box.x+box.width/2,y=box.y+box.height/2
    if(touch)await p.touchscreen.tap(x,y)
    else await p.mouse.click(x,y)
    await check(p,i)
  }
  await open()
  await check(p,0)
  await p.keyboard.press('ArrowLeft');await check(p,4)
  await p.keyboard.press('ArrowRight');await check(p,0)
  let first
  for(const [i,[num,name]] of paints.entries()){
    await hit(p,i);await tick(0)
    assert.equal(await p.evaluate(()=>localStorage.getItem('orbit-rally.livery')),num)
    await open();await check(p,i)
    await shot(p,'home-'+num)
    await p.keyboard.press('Enter');await p.keyboard.down('ArrowUp');await tick(70)
    await p.keyboard.down('ArrowRight');await p.keyboard.down('Space');await tick(5)
    const data={num,name,kph:await p.textContent('#kph'),time:await p.textContent('#elapsed'),state:await p.textContent('#driftState')}
    assert.equal(data.time,'00:04.042');assert.equal(data.kph,'122');assert.equal(data.state,'Release')
    assert(!await p.isVisible('#paints'))
    await check(p,i)
    const pic=pixels(await shot(p,'drive-'+num))
    if(first){
      let changed=0
      for(let y=397;y<610;y++)for(let x=410;x<790;x++){
        const j=(y*1280+x)*3
        if([0,1,2].some(k=>Math.abs(pic[j+k]-first[j+k])>30))changed++
      }
      data.changed=changed
      assert(changed>4500)
    }else first=pic
    await p.keyboard.up('ArrowUp');await p.keyboard.up('ArrowRight');await p.keyboard.up('Space')
    await p.keyboard.press('KeyR');await tick(1)
    assert.equal(await p.getAttribute('body','data-mode'),'count')
    await p.keyboard.press('Escape')
    await p.locator('#menu').dispatchEvent('click');await tick(0)
    await check(p,i)
    report.styles.push(data);console.log(data)
  }
  await p.evaluate(()=>localStorage.setItem('orbit-rally.livery','invalid'));await open();await check(p,0)
  const phone=await browser.newPage({hasTouch:true,isMobile:true,viewport:{width:390,height:844}})
  watch(phone)
  await phone.goto(server.url);await phone.waitForSelector('#paints')
  await phone.evaluate(()=>document.fonts.ready)
  await hit(phone,1,true)
  await phone.reload();await phone.waitForSelector('#paints');await check(phone,1)
  for(const [width,height] of [[390,844],[320,568],[568,320],[844,390],[1024,768],[768,1024],[512,512],[375,667],[1280,720]]){
    await phone.setViewportSize({width,height})
    await phone.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))))
    const box=await phone.locator('#paints').boundingBox()
    const row=await phone.locator('#intro .actions').boundingBox()
    const footer=await phone.locator('footer').boundingBox()
    const fits=box.x>=0&&box.x+box.width<=width+.001&&row.y+row.height<=box.y&&box.y+box.height<=footer.y
    report.layouts.push({width,height,box,fits})
    await shot(phone,'touch-'+width)
  }
  await phone.tap('#start')
  await phone.waitForFunction(()=>document.body.dataset.mode==='run')
  await phone.tap('[data-key=left]');await check(phone,1)
  await phone.tap('#stop')
  await phone.tap('#menu')
  await hit(phone,2,true)
  report.touchReturn=true
  const blocked=await browser.newPage()
  watch(blocked)
  await blocked.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw Error('storage disabled')}}))
  await blocked.goto(server.url);await blocked.waitForSelector('#paints')
  await check(blocked,0);await hit(blocked,3)
  report.noStorage=true
  console.log(report.layouts.map(v=>[v.width,v.height,v.fits]),report.errors)
  writeFileSync(dir+'/paint.json',JSON.stringify(report,null,2))
  assert.deepEqual(report.errors,[])
  assert(report.layouts.every(b=>b.fits))
}finally{await browser.close();server.close()}
