// Full desktop view of the first melee windup and the player's forward dash.
import {open} from './browser.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const [name]=process.argv.slice(2)
assert(name)
const out='evidence/'+name
mkdirSync(out)
const {page,browser,close,errors}=await open()
const report={chrome:browser.version(),frames:[],errors}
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
  await page.locator('#start').click()
  await step(2,17);await step(44)
  for(let f=0;f<30;f++){
    if(f===3){await page.keyboard.down('w');await page.keyboard.press('Space')}
    if(f===7){await page.keyboard.up('w');await page.keyboard.down('f')}
    await step(1)
    const data=await page.evaluate(()=>window.labels)
    const hp=Number(data[data.indexOf('/ 100')-1]),ammo=Number(data[data.indexOf('PULSE RIFLE')+1])
    assert.equal(hp,100)
    report.frames.push({frame:f,hp,ammo,kills:data.find(s=>s.endsWith(' / 14')),warning:data.includes('DANGER')})
    if([2,3,4,5,6,7,8,9,10,13,21,29].includes(f))await page.screenshot({path:out+'/dash-'+f+'.png'})
    if(f===6){
      await page.keyboard.press('p');await step(12)
      assert.equal((await page.locator('h2').innerText()).toLowerCase(),'paused')
      await page.keyboard.up('w')
      await page.keyboard.press('p')
      assert.deepEqual(await page.evaluate(()=>window.labels),data)
    }
  }
  await page.keyboard.up('f')
  assert(report.frames[2].warning&&!report.frames[5].warning)
  assert(report.frames.at(-1).ammo<20)
  assert.deepEqual(errors,[])
  console.log(report.frames[2],report.frames[7],report.frames.at(-1))
}finally{
  writeFileSync(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await close()
}
