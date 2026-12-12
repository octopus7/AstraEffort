// Play every mission through the browser. No state injected into the game.
import {open} from './browser.mjs'
import {writeFileSync,mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const [name,style='still',range='12345',device='desktop',input='tap']=process.argv.slice(2)
assert(name)
const dir='evidence/'+name+'-'+style+'-'+device
mkdirSync(dir)
const touch=device!=='desktop',active=style==='evade'
const [width,height]=device==='wide'?[844,390]:device==='small'?[320,568]:[390,844]
const {page,browser,errors,close}=await open(touch?{width,height,touch:true}:{})
const sliding=touch&&input==='slide'
const report={style,browser:browser.version(),touch,input,errors,entries:[],slides:[]}
try{
  await page.waitForFunction(()=>typeof window.Xeno==='function')
  const stamp=new Date('2026-12-12T10:00:00Z')
  await page.clock.install({time:stamp});await page.clock.pauseAt(new Date(+stamp+1000))
  await page.evaluate(()=>{
    const c=document.querySelector('#overlay').getContext('2d')
    const clear=c.clearRect,fill=c.fillText
    let row
    c.clearRect=function(...args){row=window.hud=[];return clear.apply(c,args)}
    c.fillText=function(...args){row.push(String(args[0]));return fill.apply(c,args)}
  })
  const step=async(ms=65)=>{await page.clock.fastForward(ms)}
  const shot=key=>page.screenshot({path:dir+'/'+key+'.png'})
  const session=touch?await page.context().newCDPSession(page):null
  const contact=(type,...touchPoints)=>session.send('Input.dispatchTouchEvent',{type,touchPoints})
  for(const m of range){
    const i=Number(m)-1
    await page.locator('#missions').click()
    await page.locator('.mission').nth(i).click()
    await step(17);await step(17)
    assert(await page.locator('.playing').count())
    let hp=100,minHp=100,prev='',key='',last=[],f=0,events=[],fire,dodgeAt=-1,pulseAt=-1,escapes=0
    if(touch){
      const box=await page.locator('#fire').boundingBox()
      fire={x:box.x+box.width/2,y:box.y+box.height/2,id:1}
      await contact('touchStart',fire)
    }else await page.keyboard.down('f')
    for(;f<900;f++){
      const cycle=Math.floor(f/21)
      if(style==='roots'&&f===dodgeAt+5&&dodgeAt>=0){
        assert(last.includes('CLEAR'))
        await shot('clear-'+escapes++)
      }
      if(style==='counter'&&(f===153||f===212)||style==='roots'&&(f===dodgeAt||f===pulseAt)){
        const labels=await page.evaluate(()=>window.hud)
        if(style==='counter')assert(labels.includes('SPORE RAIN'))
        else if(f===dodgeAt)assert(labels.includes('DASH OUT'))
        const act=f===153||f===dodgeAt?'dodge':'nova'
        await shot(act+'-before-'+f)
        if(touch){
          const rect=await page.locator('#'+act).boundingBox()
          const point={x:rect.x+rect.width/2,y:rect.y+rect.height/2,id:2}
          if(sliding)await contact('touchMove',{...point,id:fire.id})
          else{
            await contact('touchStart',fire,point)
            await contact('touchEnd')
            await contact('touchStart',fire)
          }
        }else await page.keyboard.press(act==='dodge'?'Space':'e')
      }
      if(active){
        if(!(f%21)){
          if(key)await page.keyboard.up(key)
          key=cycle%2?'d':'a';await page.keyboard.down(key)
          if(cycle%6===1)await page.keyboard.press('e')
        }
        if(cycle%4===2&&f%21===4)await page.keyboard.press('Space')
      }
      await step()
      if(sliding&&style==='roots'&&(f===dodgeAt||f===pulseAt)){
        const control=f===dodgeAt?'dodge':'nova'
        const time=await page.locator('#'+control).getAttribute('data-time')
        assert(time)
        report.slides.push({frame:f,control,time})
        await shot('slide-'+control+'-'+f)
        await contact('touchMove',fire)
      }
      const {playing,row}=await page.evaluate(()=>({playing:document.body.classList.contains('playing'),row:window.hud}))
      if(row.includes('/ 100')){
        const value=Number(row[row.indexOf('/ 100')-1])
        const msg=row.find(s=>/^!$|^DANGER|^WAVE CLEAR|^WAVE 02|^WAVE 03|^SPORE|^INCOMING|^RAPTOR AMBUSH|^THORN ROOTS/.test(s))||''
        if(style==='roots'&&msg!==prev){
          if(msg==='RAPTOR AMBUSH'||msg==='THORN ROOTS')dodgeAt=f+13
          if(prev==='RAPTOR AMBUSH')pulseAt=f+3
        }
        if(value!==hp||msg!==prev)events.push({frame:f,hp:value,msg})
        if(msg&&msg!==prev&&!/^WAVE/.test(msg)&&i<3&&events.length<15)await shot(m+'-warn-'+f)
        hp=value;prev=msg;minHp=Math.min(minHp,hp);last=row
      }
      if(!playing)break
      if(style==='roots'&&f===29&&!touch){
        const countdown=row.find(s=>/^\d\.\ds$/.test(s))
        assert(countdown)
        await page.keyboard.press('p')
        assert.equal((await page.locator('h2').innerText()).toLowerCase(),'paused')
        for(let n=0;n<35;n++)await step()
        await page.keyboard.press('p')
        assert((await page.evaluate(()=>window.hud)).includes(countdown))
        report.resumedAt=countdown
        await page.keyboard.up('f');await page.keyboard.down('f')
        await shot('resumed')
      }
      if(style==='roots'&&f===369){
        assert(row.includes('17 / 17'))
        await shot('gate-open')
      }
      if(style==='counter'&&(f===158||f===215)){
        const reaction=f===158?'LANE CLEAR':'SPORES DISPERSED'
        assert(row.includes(reaction),row.join(' '))
        await shot(f===158?'dodge-success':'pulse-success')
      }
      if(i===0&&[12,68,126,145,152,157,160,163,165,167,171,180,205,220].includes(f)||i===2&&[23,34,42,46,48,49,50,51,52,58,80,151,217,227,234,277,299].includes(f))await shot(m+'-frame-'+f)
    }
    if(touch){
      await shot(m+'-before-release')
      report.beforeRelease=await page.evaluate(()=>({play:document.body.className,title:document.querySelector('h2')?.innerText,focus:document.activeElement?.id,under:document.elementFromPoint(innerWidth*.855,innerHeight*.784)?.outerHTML.slice(0,150)}))
      await contact('touchEnd')
      await shot(m+'-after-release')
      report.afterRelease=await page.evaluate(()=>({play:document.body.className,title:document.querySelector('h2')?.innerText,focus:document.activeElement?.id,under:document.elementFromPoint(innerWidth*.855,innerHeight*.784)?.outerHTML.slice(0,150)}))
      assert(report.beforeRelease.title)
      assert.equal(report.beforeRelease.title,report.afterRelease.title)
    }
    else await page.keyboard.up('f')
    if(key)await page.keyboard.up(key)
    const header=(await page.locator('h2').innerText({timeout:3000})).toLowerCase()
    const stats=await page.locator('.stats strong').allTextContents()
    assert(['mission clear','haven saved','marine down'].includes(header))
    const entry={mission:m,header,stats,hp,minHp,frames:f+1,events}
    report.entries.push(entry)
    if(style==='roots'){
      if(sliding)assert.equal(report.slides.length,5)
      assert.equal(minHp,100)
      assert.equal(escapes,3)
      assert.equal(stats[1],'17 / 17')
      assert.equal(events.filter(e=>e.msg==='RAPTOR AMBUSH').length,2)
    }
    if(style==='counter'){
      assert.equal(minHp,100)
      assert.equal(stats[0],'5,800')
      assert.equal(events.filter(e=>e.msg==='SPORE RAIN').length,2)
    }
    console.log(style,m,header,stats,hp,minHp,f+1)
    await shot(m+'-result')
    await page.locator('[data-go=home]').click()
  }
  assert.deepEqual(errors,[])
}finally{
  writeFileSync(dir+'/report.json',JSON.stringify(report,null,2)+'\n')
  await close()
}
