// Repeat each choice from the first circular strike, using screen input only.
// Detect the old canvas outlines and read the displayed countdown and health.
import {open} from './browser.mjs'
import {writeFileSync,mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const [build,device='desktop',ids='435',routes='hold,dodge',strict='']=process.argv.slice(2)
const [width,height]=({desktop:[1280,720],mini:[568,320],phone:[390,844],wide:[844,390],small:[320,568]})[device]
const touch=device!=='desktop',out='evidence/'+build+'-'+device
mkdirSync(out)
const {page,close,browser,errors}=await open({width,height,touch})
const report={width,height,chrome:browser.version(),errors,records:[]}
try{
  await page.waitForFunction(()=>typeof window.Xeno==='function')
  const stamp=new Date('2026-12-12T10:00:00Z')
  await page.clock.install({time:stamp});await page.clock.pauseAt(new Date(+stamp+1000))
  await page.evaluate(()=>{
    const c=document.querySelector('#overlay').getContext('2d'),text=c.fillText,clear=c.clearRect,stroke=c.stroke
    c.clearRect=function(...args){window.labels=[];window.rings=0;return clear.apply(this,args)}
    c.fillText=function(...args){window.labels.push(String(args[0]));return text.apply(this,args)}
    c.stroke=function(...args){if(['#ff3e48','#ffb270'].includes(c.strokeStyle))window.rings++;return stroke.apply(this,args)}
  })
  const step=async(n,dt=65)=>{for(let j=0;j<n;j++)await page.clock.fastForward(dt)}
  const click=selector=>touch?page.locator(selector).tap():page.locator(selector).click()
  const session=touch?await page.context().newCDPSession(page):null
  const contact=(type,...touchPoints)=>session.send('Input.dispatchTouchEvent',{type,touchPoints})
  const at=async(id,key=1,dx=0)=>{
    const b=await page.locator('#'+id).boundingBox()
    return {x:b.x+b.width*(.5+dx),y:b.y+b.height/2,id:key}
  }
  const read=()=>page.evaluate(()=>({labels:window.labels,rings:window.rings}))
  for(const id of ids)for(const route of routes.split(',')){
    await click('#missions')
    if(touch)await page.locator('.mission').nth(+id-1).tap()
    else await page.locator('.mission').nth(+id-1).click()
    await step(2,17)
    const fire=touch&&await at('fire'),stick=touch&&await at('stick',2,-.4)
    const hold=()=>touch?contact('touchStart',fire):page.keyboard.down('f')
    const up=()=>touch?contact('touchEnd'):page.keyboard.up('f')
    await hold()
    const name=id+'-'+route
    const record={id,route,frames:[]}
    report.records.push(record)
    let start=-1,initial
    for(let f=1;f<=365;f++){
      let t=start<0?-1:f-start
      const pace=['pace','left','override'].includes(route),dir=route==='left'?'a':'d'
      if(pace&&t===1){
        if(touch)await contact('touchStart',fire,await at('stick',2,dir==='a'?-.4:.4))
        else await page.keyboard.down(dir)
      }
      if(pace&&t===6){
        if(touch){await up();await hold()}
        else await page.keyboard.up(dir)
      }
      if(route==='override'&&t===8){
        if(touch)await contact('touchStart',fire,stick)
        else await page.keyboard.down('a')
      }
      if(t===8&&route!=='hold'){
        if(touch&&route==='override')await contact('touchMove',await at('dodge'),stick)
        else if(touch)await contact('touchMove',await at(route==='pulse'?'nova':'dodge'))
        else await page.keyboard.press(route==='pulse'?'e':'Space')
      }
      if(t===9&&route==='override'){
        if(touch){await up();await hold()}
        else await page.keyboard.up('a')
      }else if(t===9&&touch&&route!=='hold')await contact('touchMove',fire)
      if(route==='back'){
        if(t===14){
          if(touch)await contact('touchStart',fire,stick)
          else await page.keyboard.down('a')
        }
        if(t===23){
          if(touch){await up();await hold()}
          else await page.keyboard.up('a')
        }
      }
      await step(1)
      const {labels,rings}=await read()
      const hp=Number(labels[labels.indexOf('/ 100')-1])
      const warning=labels.find(s=>/CORE STRIKE|DECK STRIKE|RELAY LOCK/.test(s))
      if(start<0&&!warning)continue
      if(start<0){start=f;t=0;initial=hp;record.start=f}
      const hud=labels.filter(s=>/CORE STRIKE|DECK STRIKE|RELAY LOCK|MOVE|DASH OUT|CLEAR|JAM|LOCK BROKEN|^[0-9]\.[0-9]s$|GET OUT|PULSE NOW|RELAY LOST/.test(s))
      record.frames.push({t,hp,rings,hud})
      if((['hold','dodge'].includes(route)?[7,15,21,24,25,27]:[11,21,27]).includes(t))await page.screenshot({path:out+'/'+name+'-'+t+'.png'})
      if(t===5&&route==='hold'){
        await up();await click('#pausegame');await step(27)
        assert.equal(await page.locator('h2').innerText(),'PAUSED')
        await click('[data-go=resume]')
        const resumed=await read()
        assert.deepEqual(resumed.labels.filter(v=>/STRIKE|LOCK|^[0-9]\.[0-9]s$/.test(v)),labels.filter(v=>/STRIKE|LOCK|^[0-9]\.[0-9]s$/.test(v)))
        record.pause=true
        await hold()
      }
      if(t===36)break
    }
    await up()
    assert(start>=0,name)
    const end=record.frames.at(-1).hp
    record.health=[initial,end]
    record.rings=record.frames.reduce((a,r)=>a+r.rings,0)
    console.log(device,name,start,record.health,record.rings,record.frames[21].hud.join(' '))
    if(strict){
      assert.equal(record.rings,0)
      const saw=(i,s)=>record.frames[i].hud.includes(s)
      const safe=['dodge','pace','left'].includes(route)
      assert(saw(0,'1.6s'))
      if(route==='pulse'&&id==='2')assert(saw(11,'LOCK BROKEN'))
      else{
        assert(saw(24,'0.1s'))
        assert.equal(saw(21,'CLEAR'),safe)
      }
      if(route==='back')assert(saw(11,'CLEAR'))
      assert.equal(end,safe||route==='pulse'&&id==='2'?100:id==='2'?82:77)
    }
    await click('#pausegame')
    await click('[data-go=home]')
  }
  assert.deepEqual(errors,[])
}finally{
  writeFileSync(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await close()
}
