// Observe the same opening pair of Wisps from Mission Select, without test hooks in the game.
import {open} from './browser.mjs'
import {writeFileSync,mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const [version,device='desktop',paths='stay',strict='']=process.argv.slice(2)
const [width,height]=({desktop:[1280,720],mini:[568,320],phone:[390,844],wide:[844,390],small:[320,568]})[device]
const touch=device!=='desktop',out='evidence/'+version+'-'+device
mkdirSync(out)
const {page,close,browser,errors}=await open({width,height,touch})
const report={width,height,chrome:browser.version(),errors,paths:[]}
try{
  await page.waitForFunction(()=>typeof window.Xeno==='function')
  const stamp=new Date('2026-12-12T10:00:00Z')
  await page.clock.install({time:stamp});await page.clock.pauseAt(new Date(+stamp+1000))
  await page.evaluate(()=>{
    const ctx=document.querySelector('#overlay').getContext('2d'),text=ctx.fillText,clear=ctx.clearRect
    ctx.clearRect=function(...args){window.labels=[];return clear.apply(this,args)}
    ctx.fillText=function(...args){window.labels.push(String(args[0]));return text.apply(this,args)}
  })
  const step=async(n,dt=65)=>{for(let j=0;j<n;j++)await page.clock.fastForward(dt)}
  const button=async id=>touch?page.locator('#'+id).tap():page.locator('#'+id).click()
  const photo=async name=>page.screenshot({path:out+'/'+name+'.png'})
  const session=touch?await page.context().newCDPSession(page):null
  const contact=(type,...touchPoints)=>session.send('Input.dispatchTouchEvent',{type,touchPoints})
  for(const path of paths.split(',')){
    const drift=path==='turn'||path==='drift'
    await button('missions')
    if(touch)await page.locator('.mission').nth(1).tap()
    else await page.locator('.mission').nth(1).click()
    await step(2,17)
    const tape={path,frames:[],events:[]}
    report.paths.push(tape)
    let old='',hp=100
    for(let f=1;f<=62;f++){
      if(path==='late'&&f===48||(drift||['early','return'].includes(path))&&f===31||path==='split'&&f===26){
        if(touch)await button('dodge')
        else await page.keyboard.press('Space')
      }
      if((drift||path==='return')&&f===36){
        if(touch){
          const box=await page.locator('#stick').boundingBox()
          await contact('touchStart',{x:box.x+box.width*(drift?.335:.1),y:box.y+box.height*.5,id:1})
        }else await page.keyboard.down('a')
      }
      if(path==='turn'&&f===44){
        const box=await page.locator('#stick').boundingBox()
        await contact('touchMove',{x:box.x+box.width*.9,y:box.y+box.height*.5,id:1})
      }
      if(path==='return'&&f===45||drift&&f===52){
        if(touch)await contact('touchEnd')
        else await page.keyboard.up('a')
      }
      if(path==='pulse'&&f===46){
        if(touch)await button('nova')
        else await page.keyboard.press('e')
      }
      await step(1)
      const labels=await page.evaluate(()=>window.labels)
      hp=Number(labels[labels.indexOf('/ 100')-1])
      const hint=labels.filter(s=>/^!$|WISP|SIDESTEP|TURN BACK|PATH CLEAR/.test(s))
      const state=hp+' / '+hint.join(', ')
      const row={f,hp,hint,kills:labels.find(s=>s.endsWith(' / 15')),timer:hint.includes('SIDESTEP')||hint.includes('TURN BACK')?labels[labels.indexOf('WISP FIRE')+2]:null}
      if(path==='stay'&&f===41){
        await button('pausegame');await step(24)
        assert.equal((await page.locator('h2').innerText()).toLowerCase(),'paused')
        const resume=page.locator('[data-go=resume]')
        if(touch)await resume.tap()
        else await resume.click()
        assert.deepEqual(await page.evaluate(()=>window.labels),labels)
        tape.pausedAt=row.timer
      }
      tape.frames.push(row)
      if(state!==old){tape.events.push(row);old=state}
      if((path==='stay'?[26,32,36,39,42,45,48,49,50,51,52,53,56,59,61]:[33,40,41,43,47,48,50,52,55,58,62]).includes(f))await photo(path+f)
    }
    console.log(device,path,JSON.stringify(tape.events))
    if(strict){
      assert.equal(hp,['stay','return','split','drift'].includes(path)?88:100)
      const found=(f,label)=>tape.frames[f-1].hint.includes(label)
      assert(found(25,'SIDESTEP'))
      if(path==='stay'){
        assert(tape.pausedAt)
        const hit=tape.frames.find(r=>r.hp<100).f
        assert(found(hit-1,'SIDESTEP'))
        assert.equal(tape.frames[hit-2].timer,'0.1s')
        assert(tape.frames.slice(24,hit-1).every(r=>r.hint.includes('SIDESTEP')&&!r.hint.includes('!')))
      }
      if(path==='early'||path==='return')assert(found(33,'PATH CLEAR'))
      if(path==='return')assert(found(45,'SIDESTEP'))
      if(drift)assert(tape.frames.some(r=>r.hint.includes('TURN BACK')))
      if(path==='turn')assert(found(47,'PATH CLEAR'))
      if(path==='split')assert(found(28,'PATH CLEAR')&&found(29,'SIDESTEP'))
      if(path==='late')assert(found(49,'PATH CLEAR'))
      if(path==='pulse')assert(found(45,'SIDESTEP')&&!found(46,'WISP FIRE'))
    }
    await button('pausegame')
    if(touch)await page.locator('[data-go=home]').tap()
    else await page.locator('[data-go=home]').click()
  }
  assert.deepEqual(errors,[])
}finally{
  writeFileSync(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await close()
}
