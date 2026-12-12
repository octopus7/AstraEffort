// Replay the same keyboard input as run-through on the Hiveworld. Record
// the actual HUD around incoming attacks and compare a lateral dash.
import {open} from './browser.mjs'
import {writeFileSync,mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const [version,timing='-1,256']=process.argv.slice(2)
const out='evidence/'+version
mkdirSync(out)
const {page,close,browser,errors}=await open()
const report={chrome:browser.version(),runs:[],errors}
try{
  await page.waitForFunction(()=>typeof window.Xeno==='function')
  const stamp=new Date('2026-12-12T10:00:00Z')
  await page.clock.install({time:stamp});await page.clock.pauseAt(new Date(+stamp+1000))
  await page.evaluate(()=>{
    const ctx=document.querySelector('#overlay').getContext('2d'),text=ctx.fillText,clear=ctx.clearRect
    ctx.clearRect=function(...args){window.labels=[];return clear.apply(this,args)}
    ctx.fillText=function(...args){window.labels.push(String(args[0]));return text.apply(this,args)}
  })
  for(const when of timing.split(',')){
    await page.locator('#missions').click()
    await page.locator('.mission').nth(3).click()
    for(let i=0;i<2;i++)await page.clock.fastForward(17)
    await page.keyboard.down('f')
    const events=[]
    let hp=100,key='',previous=''
    for(let f=0;f<640;f++){
      if(f%21===0){
        if(key)await page.keyboard.up(key)
        const n=f/21
        key=n%2?'d':'a'
        await page.keyboard.down(key)
        if(n%6===1)await page.keyboard.press('e')
      }
      if(f===+when)await page.keyboard.press('Space')
      await page.clock.fastForward(65)
      const data=await page.evaluate(()=>({playing:document.body.classList.contains('playing'),labels:window.labels}))
      if(!data.playing)break
      const labels=data.labels,health=Number(labels[labels.indexOf('/ 100')-1])
      const kills=labels.find(s=>s.endsWith(' / 15')),streak=labels[labels.indexOf('STREAK')+1]
      const info=labels.filter(s=>/WISP|STRIKE|VOLLEY|SIDESTEP|PATH CLEAR/.test(s))
      if(health!==hp||previous!==kills||[211,246,252,255,258,259,260,261,269,273].includes(f))
        events.push({f,health,hpDiff:health-hp,kills,streak,info})
      if(health!==hp||[211,246,252,255,258,259,260,261,269,273].includes(f))
        await page.screenshot({path:out+'/dash'+when+'-frame'+f+'.png'})
      hp=health;previous=kills
    }
    await page.keyboard.up('f');await page.keyboard.up(key)
    const result=await page.locator('h2').innerText({timeout:3000})
    const stats=await page.locator('.stats strong').allTextContents()
    report.runs.push({when,events,result,stats})
    console.log(when,events.filter(e=>e.hpDiff),result,stats)
    await page.screenshot({path:out+'/dash'+when+'-result.png'})
    assert.equal(result,'MISSION CLEAR')
    await page.locator('[data-go=home]').click()
  }
  assert.deepEqual(errors,[])
}finally{
  writeFileSync(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await close()
}
