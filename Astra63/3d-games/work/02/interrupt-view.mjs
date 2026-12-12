// Reorient the viewport with two contacts down, then resume with both released.
// No state setters in the app, and no direct calls to the game's event handlers.
import {open} from './browser.mjs'
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
const [label,dimensions='320x480,480x320,320x568,568x320,390x844,844x390',variant='final']=process.argv.slice(2)
const out='evidence/'+label,baseline=variant==='before'
mkdirSync(out)
const {page,close,errors,browser}=await open({width:390,height:844,touch:true})
const report={chrome:browser.version(),errors,baseline,cases:[]}
const session=await page.context().newCDPSession(page)
const touch=(type,...touchPoints)=>session.send('Input.dispatchTouchEvent',{type,touchPoints})
const tick=async(n,dt=65)=>{for(let i=0;i<n;i++)await page.clock.fastForward(dt)}
const button=async(id,key,dir=0)=>{
  const b=await page.locator('#'+id).boundingBox()
  return {x:b.x+b.width*(.5+.4*dir),y:b.y+b.height*.5,id:key}
}
const tap=s=>page.locator(s).tap({timeout:3500})
const snap=s=>page.screenshot({path:out+'/'+s+'.png'})
const read=()=>page.evaluate(()=>{
  const t=window.labels,$=id=>document.getElementById(id),txt=sel=>document.querySelector(sel)?.innerText||null
  const num=(key,i=1)=>Number(t[t.indexOf(key)+i]?.replaceAll(',',''))
  return {play:document.body.classList.contains('playing'),menu:txt('h2'),ammo:num('PULSE RIFLE'),hp:num('/ 100',-1),kills:t.find(v=>v.endsWith(' / 14')),score:num('SCORE'),wave:t.find(v=>v.startsWith('WAVE ')),
    pad:$('stick').firstElementChild.style.transform,aim:$('touch').classList.contains('firing'),dash:$('dodge').dataset.time,nova:$('nova').dataset.time,
    status:txt('.situation'),tally:txt('.bank b'),note:txt('.interrupt'),pausedStats:[...document.querySelectorAll('.situation strong')].map(b=>b.innerText)}
})
const live=s=>[s.ammo,s.hp,s.kills,s.wave,s.dash,s.nova]
try{
  await page.waitForFunction(()=>typeof window.Xeno==='function')
  const time=new Date('2026-12-12T14:10:00Z')
  await page.clock.install({time});await page.clock.pauseAt(new Date(+time+1000))
  await page.evaluate(()=>{
    const c=document.querySelector('#overlay').getContext('2d'),clear=c.clearRect,text=c.fillText
    c.clearRect=function(...a){window.labels=[];return clear.apply(this,a)}
    c.fillText=function(...a){window.labels.push(String(a[0]));return text.apply(this,a)}
    window.changes=[]
    for(const name of ['blur','focus','visibilitychange','pagehide','pageshow','pointerup','pointercancel'])window.addEventListener(name,()=>window.changes.push([name,document.visibilityState]))
  })
  for(const device of dimensions.split(',')){
    const [width,height]=device.split('x').map(Number)
    await page.setViewportSize({width,height});await tick(2)
    await tap('#start');await tick(2,17);await tick(14)
    const steer=await button('stick',1,1),fire=await button('fire',2),dash=await button('dodge',2)
    await touch('touchStart',steer);await touch('touchStart',steer,fire);await tick(8)
    await touch('touchMove',steer,dash);await tick(2);await touch('touchMove',steer,fire);await tick(1)
    const row={device,held:await read()}
    report.cases.push(row)
    assert(row.held.aim&&row.held.pad&&row.held.ammo<28&&row.held.dash)
    await snap(device+'-held')
    await page.setViewportSize({width:height,height:width});await tick(2)
    row.turned=await read()
    await tick(13)
    row.wait=await read()
    await snap(device+'-turned')
    console.log(device,'rotation',row.held.ammo,row.wait.ammo,row.wait.menu,row.wait.pad,row.wait.aim)
    await touch('touchEnd');await tick(1)
    row.released=await read()
    if(!baseline){
      assert.equal(row.turned.menu,'PAUSED')
      assert.equal(row.turned.pad,'')
      assert(!row.turned.aim)
      assert.deepEqual(live(row.held),live(row.turned))
      assert.deepEqual(live(row.held),live(row.wait))
      assert.deepEqual(live(row.held),live(row.released))
      assert.match(row.turned.note,/rotated/i)
      assert.equal(row.turned.tally,'0')
      assert.deepEqual(row.turned.pausedStats,['1 / 2',row.held.kills,String(row.held.hp),String(row.held.ammo)])
      const bounds=await page.locator('.pause').boundingBox()
      assert(bounds.y>=0&&bounds.x>=0&&bounds.y+bounds.height<=width+1&&bounds.x+bounds.width<=height+1,JSON.stringify(bounds))
      row.buttons=await page.locator('.pause .action').evaluateAll(items=>items.map(el=>{
        const {x,y,width,height}=el.getBoundingClientRect()
        return {x,y,width,height}
      }))
      if(height>width){
        assert.equal(row.buttons[0].height,row.buttons[1].height)
        assert.equal(row.buttons[0].y,row.buttons[1].y)
      }
      assert(row.buttons.every(b=>b.height>=35.99&&b.width>120))
      await tap('[data-go=controls]');await page.keyboard.press('Escape');await tick(3)
      row.back=await read()
      assert.deepEqual(live(row.held),live(row.back))
      await tap('[data-go=resume]');await tick(4)
      row.free=await read()
      assert(row.free.play&&!row.free.aim&&!row.free.pad&&row.free.ammo===row.held.ammo)
      await snap(device+'-resume')
      const pad2=await button('stick',1,-1),fire2=await button('fire',2)
      await touch('touchStart',pad2,fire2);await tick(6)
      row.rearmed=await read()
      assert(row.rearmed.pad&&row.rearmed.aim&&row.rearmed.ammo<row.free.ammo)
      await snap(device+'-new')
      await touch('touchCancel');await tick(6)
      row.cancel=await read()
      assert(row.cancel.play&&!row.cancel.pad&&!row.cancel.aim&&row.cancel.ammo===row.rearmed.ammo)
      await page.setViewportSize({width,height});await tick(3)
      assert((await read()).play,'hands-free rotation should keep playing')
      await touch('touchStart',await button('stick',1,1),await button('fire',2));await tick(1)
      await page.setViewportSize({width:width-5,height:height-5});await tick(2)
      row.resize=await read()
      assert(row.resize.play&&row.resize.aim&&row.resize.pad)
      await touch('touchEnd')
    }
    if((await read()).play)await tap('#pausegame')
    await tap('[data-go=home]')
    row.changes=await page.evaluate(()=>window.changes.splice(0))
  }
  assert.deepEqual(errors,[])
}finally{
  writeFileSync(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await close()
}
