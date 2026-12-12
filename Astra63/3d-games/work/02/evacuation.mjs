// Withhold the last kill, then pause mid-flight. Compare rendered pixels
// in the launch area before and after pausing the game's own clock.
import {open} from './browser.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const out='evidence/'+process.argv[2]
mkdirSync(out,{recursive:true})
const {page,errors,close}=await open()
try{
  await page.waitForFunction(()=>typeof window.Xeno==='function')
  const stamp=new Date('2026-12-12T10:00:00Z')
  await page.clock.install({time:stamp})
  await page.clock.pauseAt(new Date(+stamp+1000))
  const tick=async(n,dt=65)=>{for(let i=0;i<n;i++)await page.clock.fastForward(dt)}
  const snap=async name=>page.screenshot({path:out+'/'+name+'.png'})
  await page.locator('#start').click()
  await tick(2,17)
  await page.mouse.move(665,348)
  await tick(16)
  await page.keyboard.down('f')
  await tick(201)
  await page.keyboard.up('f')
  await tick(70)
  await snap('waiting')
  assert(await page.locator('.playing').count())
  await page.keyboard.down('f')
  await tick(26)
  await page.keyboard.up('f')
  await snap('flight')
  const clip={x:530,y:75,width:467,height:174}
  const before=await page.screenshot({clip})
  await page.keyboard.press('Escape')
  await tick(80)
  assert.equal((await page.locator('h2').innerText({timeout:2000})).toLowerCase(),'paused')
  await page.keyboard.press('Escape')
  await snap('resumed')
  const after=await page.screenshot({clip})
  const same=before.equals(after)
  await tick(8)
  const advanced=!(await page.screenshot({clip})).equals(after)
  await snap('later')
  await tick(32)
  const result=(await page.locator('h2').innerText({timeout:2000})).toLowerCase()
  const stats=(await page.locator('.stats').innerText()).replaceAll('\n',' ')
  const evidence={holdSeconds:70*.065,pauseSeconds:80*.065,clip,same,advanced,result,stats,errors}
  writeFileSync(out+'/checks.json',JSON.stringify(evidence,null,2)+'\n')
  console.log(evidence)
  assert.equal(result,'mission clear')
  assert.deepEqual(errors,[])
  assert(same&&advanced)
}finally{await close()}
