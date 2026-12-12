// Direct multitouch events. Collect visible UI, do not set any gameplay state.
import {open} from './browser.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const [name,device='phone',stage='after']=process.argv.slice(2)
const [width,height]=({compact:[480,320],classic:[640,480],phone:[390,844],small:[320,568],mini:[568,320],wide:[844,390],tall:[360,800],tablet:[768,1024]})[device]
const before=stage==='before',dir='evidence/'+name+'-'+device
mkdirSync(dir)
const {page,close,browser,errors}=await open({touch:true,width,height})
const report={width,height,chrome:browser.version(),errors}
try{
  await page.waitForFunction(()=>typeof window.Xeno==='function')
  const stamp=new Date('2026-12-12T10:00:00Z')
  await page.clock.install({time:stamp});await page.clock.pauseAt(new Date(+stamp+1000))
  await page.evaluate(()=>{
    const ctx=document.querySelector('#overlay').getContext('2d'),text=ctx.fillText,clear=ctx.clearRect
    ctx.clearRect=function(...a){window.tags=[];return clear.apply(this,a)}
    ctx.fillText=function(...a){window.tags.push(String(a[0]));return text.apply(this,a)}
  })
  const step=async(n,dt=65)=>{for(let i=0;i<n;i++)await page.clock.fastForward(dt)}
  const session=await page.context().newCDPSession(page)
  const contact=(type,...touchPoints)=>session.send('Input.dispatchTouchEvent',{type,touchPoints})
  const point=async(id,x=.5,y=.5)=>{
    const box=await page.locator('#'+id).boundingBox()
    return {x:box.x+x*box.width,y:box.y+y*box.height,id:id==='stick'?1:2}
  }
  async function read(key,snap=true){
    const row=await page.evaluate(()=>{
      const t=window.tags
      const text=id=>document.getElementById(id).dataset.time||null
      return {ammo:Number(t[t.indexOf('PULSE RIFLE')+1]),hp:Number(t[t.indexOf('/ 100')-1]),
        kills:t.find(s=>s.endsWith(' / 14')),dodge:text('dodge'),nova:text('nova'),
        buttons:document.getElementById('touch').className,oldBar:t.includes('DASH')&&t.includes('PULSE'),
        oldTimers:t.filter(s=>/^\d\.\ds$/.test(s)),streak:t[t.indexOf('STREAK')+1]}
    })
    report[key]=row
    assert(await page.locator('body.playing').count())
    if(snap)await page.screenshot({path:dir+'/'+key+'.png'})
    return row
  }
  await page.locator('#start').tap()
  await step(2,17);await step(36)
  const stick=await point('stick',.9),fire=await point('fire'),dash=await point('dodge'),pulse=await point('nova')
  report.centers={stick,fire,dash,pulse}
  const slide=async(a,b,other)=>{
    for(let j=1;j<=3;j++)await contact('touchMove',...(other?[other]:[]),{id:a.id,x:a.x+(b.x-a.x)*j/3,y:a.y+(b.y-a.y)*j/3})
  }
  await contact('touchStart',stick)
  await contact('touchStart',stick,fire)
  await step(2)
  const held=await read('held')
  await slide(fire,dash,stick);await step(3)
  const dodged=await read('dash')
  await slide(dash,fire,stick);await step(2)
  await slide(fire,pulse,stick);await step(2)
  const used=await read('both')
  await slide(pulse,fire,stick);await step(3)
  await contact('touchEnd')
  const release=await read('release',false)
  await step(5)
  const reset=await read('rest')
  assert(release.ammo===reset.ammo)
  if(before){
    assert.equal(used.oldTimers.length,0)
    assert(used.oldBar)
  }else{
    assert(!held.oldBar&&!used.oldBar)
    assert(held.ammo<28&&dodged.ammo<held.ammo)
    assert(dodged.dodge&&!dodged.nova)
    assert(used.dodge&&used.nova)
    assert.equal(reset.hp,100)
    assert(!reset.buttons.includes('firing'))
    await step(15)
    const ready=await read('recharged')
    assert(!ready.dodge&&ready.nova)
    await page.locator('#pausegame').tap()
    await page.locator('[data-go=retry]').tap()
    await step(2,17);await step(14)
    await contact('touchStart',fire)
    await slide(fire,dash)
    await step(1)
    assert((await read('one',false)).dodge)
    await step(31)
    await contact('touchMove',{...dash,x:dash.x+3})
    await step(1)
    assert(!(await read('parked',false)).dodge,'Holding on dash must not trigger a second time')
    await slide(dash,fire)
    await slide(fire,dash)
    await step(1)
    assert((await read('two',false)).dodge)
    await contact('touchCancel')
    await step(2)
    const cancel=await read('cancel',false)
    await step(4)
    const cancel2=await read('cancel2',false)
    assert.equal(cancel.ammo,cancel2.ammo)
    assert(!cancel2.buttons.includes('firing'))
    await page.locator('#pausegame').tap()
    await page.locator('[data-go=retry]').tap()
    await step(2,17);await step(14)
    await contact('touchStart',fire)
    await step(3)
    await page.keyboard.press('p')
    await contact('touchEnd')
    await page.locator('[data-go=resume]').tap()
    await step(3)
    const resumed=await read('resumed',false)
    await step(4)
    const resumed2=await read('resumed2',false)
    assert(resumed.ammo<28&&resumed.ammo===resumed2.ammo)
    assert(!resumed.buttons.includes('firing'))
  }
  console.log(device,held,dodged,used,reset)
  assert.deepEqual(errors,[])
}finally{
  writeFileSync(dir+'/report.json',JSON.stringify(report,null,2)+'\n')
  await close()
}
