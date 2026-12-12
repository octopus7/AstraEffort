// Use real browser focus events from two Chrome tabs. Disable Playwright's
// always-focused emulation. Query the UI for each step, never the simulation.
import {open} from './browser.mjs'
import {writeFileSync,mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const out='evidence/'+process.argv[2]
mkdirSync(out)
const {page:host,browser,close}=await open()
const report={chrome:browser.version(),errors:[],cases:[]}
async function play(mode,width,height){
  const tag=mode+'-'+width,touch=mode!=='keys'&&mode!=='mouse'
  const ctx=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch})
  const page=await ctx.newPage(),other=await ctx.newPage()
  const session=await ctx.newCDPSession(page),background=await ctx.newCDPSession(other)
  const item={mode,width,height}
  report.cases.push(item)
  try{
    for(const p of [session,background])await p.send('Emulation.setFocusEmulationEnabled',{enabled:false})
    page.on('pageerror',e=>report.errors.push(e.message))
    page.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())})
    await page.bringToFront();await page.goto(host.url())
    await page.evaluate(()=>document.fonts.ready)
    await page.waitForFunction(()=>typeof window.Xeno==='function')
    const time=new Date('2026-12-12T14:00:00Z')
    await page.clock.install({time});await page.clock.pauseAt(new Date(+time+1000))
    await page.evaluate(()=>{
      const c=document.querySelector('#overlay').getContext('2d'),clear=c.clearRect,text=c.fillText
      c.clearRect=function(...a){window.labels=[];return clear.apply(this,a)}
      c.fillText=function(...a){window.labels.push(String(a[0]));return text.apply(this,a)}
      window.activity=[]
      for(const name of ['blur','focus','visibilitychange','pointerup','pointercancel'])window.addEventListener(name,()=>window.activity.push([name,document.hasFocus()]))
    })
    const tick=async(n,dt=65)=>{for(let i=0;i<n;i++)await page.clock.fastForward(dt)}
    const contact=(type,...touchPoints)=>session.send('Input.dispatchTouchEvent',{type,touchPoints})
    const at=async(id,key,dir=0)=>{
      const r=await page.locator('#'+id).boundingBox()
      return {x:r.x+r.width*(.5+dir*.34),y:r.y+r.height*.5,id:key}
    }
    const snap=name=>page.screenshot({path:out+'/'+tag+'-'+name+'.png'})
    const state=()=>page.evaluate(()=>{
      const t=window.labels
      const q=sel=>document.querySelector(sel)
      return {focus:document.hasFocus(),play:document.body.classList.contains('playing'),heading:q('h2')?.innerText,ammo:+t[t.indexOf('PULSE RIFLE')+1],
        hp:+t[t.indexOf('/ 100')-1],kills:t.find(s=>s.endsWith(' / 14')),note:q('.interrupt')?.innerText,
        fire:q('#touch').classList.contains('firing'),pad:q('#stick div').style.transform,dash:q('#dodge').dataset.time,
        panel:[...document.querySelectorAll('.situation strong')].map(s=>s.innerText)}
    })
    await page.locator('#start').click();await tick(2,17);await tick(12)
    const canvas={id:3,x:width*.5,y:height*.46}
    if(mode==='keys'){
      await page.keyboard.down('d');await page.keyboard.down('f')
    }else if(mode==='mouse'){
      await page.mouse.move(canvas.x,canvas.y);await page.mouse.down()
    }else if(mode==='canvas')await contact('touchStart',canvas)
    else{
      const stick=await at('stick',1,1)
      await contact('touchStart',stick);await tick(1)
      item.firstPad=(await state()).pad
      await contact('touchStart',stick,await at('stick',2,-1));await tick(1)
      item.duplicatePad=(await state()).pad
      assert(item.firstPad&&item.firstPad===item.duplicatePad)
      await contact('touchEnd');await tick(1)
      await contact('touchStart',stick,await at('fire',2))
    }
    await tick(6)
    item.held=await state()
    assert(item.held.play&&item.held.ammo<28&&item.held.focus)
    if(mode==='pad')assert(item.held.pad&&item.held.fire)
    await other.bringToFront()
    await other.waitForTimeout(70)
    item.background=await state()
    assert(!item.background.focus&&item.background.heading==='PAUSED')
    await page.bringToFront();await tick(20)
    item.returned=await state()
    await snap('paused')
    assert(item.returned.focus&&item.returned.heading==='PAUSED')
    assert.match(item.returned.note,/controls released/i)
    assert.deepEqual(item.returned.panel,['1 / 2',item.held.kills,String(item.held.hp),String(item.held.ammo)])
    assert.equal(item.returned.ammo,item.held.ammo)
    assert(!item.returned.pad&&!item.returned.fire)
    if(mode==='keys'||mode==='pad'){
      item.navigation=[]
      for(const key of ['ArrowDown','ArrowDown','ArrowRight','ArrowUp']){
        await page.keyboard.press(key)
        item.navigation.push(await page.evaluate(()=>document.activeElement.dataset.go))
      }
      assert.deepEqual(item.navigation,width>height?['resume','controls','home','retry']:['resume','retry','controls','retry'])
      await page.keyboard.press('p')
    }else await page.keyboard.press('Enter')
    await tick(2)
    if(mode==='keys'){
      // The same physical keys repeat after the interruption.
      await page.keyboard.down('d');await page.keyboard.down('f')
    }else if(mode==='mouse')await page.mouse.move(canvas.x+22,canvas.y)
    else if(mode==='canvas')await contact('touchMove',{...canvas,x:canvas.x+26})
    else await contact('touchMove',await at('stick',1,-1),await at('dodge',2))
    await tick(7)
    item.stale=await state()
    assert(item.stale.play&&!item.stale.pad&&!item.stale.fire&&!item.stale.dash)
    assert.equal(item.stale.ammo,item.held.ammo)
    if(mode==='keys'){
      await page.keyboard.up('d');await page.keyboard.up('f')
      await page.keyboard.down('f')
    }else if(mode==='mouse'){
      await page.mouse.up();await page.mouse.down()
    }else{
      await contact('touchEnd');await tick(1)
      await contact('touchStart',await at('stick',1,-1),await at('fire',2))
    }
    await tick(6)
    item.fresh=await state()
    assert(item.fresh.ammo<item.stale.ammo)
    if(touch)assert(item.fresh.pad&&item.fresh.fire)
    await snap('playing')
    if(touch)await contact('touchEnd')
    else if(mode==='keys')await page.keyboard.up('f')
    else await page.mouse.up()
    item.events=await page.evaluate(()=>window.activity)
    console.log(tag,item.held.ammo,item.stale.ammo,item.fresh.ammo,item.events.filter(([ev])=>ev==='blur'||ev==='focus'))
  }finally{await ctx.close()}
}
try{
  for(const args of [['pad',480,320],['pad',320,568],['canvas',390,844],['keys',1280,720],['mouse',1280,720]])await play(...args)
  assert.deepEqual(report.errors,[])
}finally{
  writeFileSync(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await close()
}
