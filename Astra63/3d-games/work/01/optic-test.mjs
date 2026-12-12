// Unmodified shipping game. Keep the launch camera and the stopped
// vehicle at identical timestamps through keyboard events and a fixed RAF.
import {chromium} from 'playwright-core'
import {serve} from './server.mjs'
import {writeFileSync,mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const folder='review/round-'+(process.argv[2]||'030')
mkdirSync(folder,{recursive:true})
const prefix=folder+'/optic-'+(process.argv[3]||'after')
const server=await serve(),browser=await chromium.launch({channel:'chrome',headless:true})
try{
  const errors=[]
  const page=await browser.newPage({viewport:{width:1280,height:720}})
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  page.on('pageerror',e=>errors.push(e.message))
  await page.addInitScript(()=>{
    let f,t
    window.requestAnimationFrame=fn=>{f=fn;return 1}
    window.step=n=>{
      if(!t){t=performance.now();f(t)}
      while(n--){t+=100;f(t)}
      const get=id=>document.getElementById(id).textContent
      return {mode:document.body.dataset.mode,paint:get('paintName'),time:get('elapsed'),kph:get('kph')}
    }
  })
  const step=n=>page.evaluate(n=>step(n),n)
  const captures={}
  async function save(name,n){
    captures[name]=await step(n)
    await page.screenshot({path:prefix+'-'+name+'.png'})
  }
  await page.goto(server.url)
  await page.evaluate(()=>document.fonts.ready);await step(2)
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('Enter')
  await save('sweep',5)
  const speedMeter={sweep:await page.locator('#speed').isVisible()}
  await step(6)
  speedMeter.beforeLaunch=await page.locator('#speed').isVisible()
  await save('idle',24)
  speedMeter.onTrack=await page.locator('#speed').isVisible()
  await page.keyboard.press('KeyR');await page.keyboard.down('KeyS')
  await save('brake',35)
  await page.keyboard.up('KeyS')
  const result={utc:new Date().toISOString(),browser:browser.version(),captures,speedMeter,errors}
  console.log(result)
  assert.deepEqual(errors,[]);assert.equal(captures.sweep.mode,'count')
  if(process.argv[3]!=='before')assert.deepEqual(speedMeter,{sweep:false,beforeLaunch:true,onTrack:true})
  assert.deepEqual(captures.idle,captures.brake)
  assert.equal(captures.brake.mode,'run');assert.equal(+captures.brake.kph,0)
  writeFileSync(prefix+'.json',JSON.stringify(result,null,2))
}finally{await browser.close();server.close()}
