// Reproduce the approach, an attack tell, manual fire and movement in Chrome.
import {open} from './browser.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const folder=process.argv[2]||'trial'
const out='evidence/'+folder
const widths={desktop:[1280,720],tablet:[960,720],mobile:[390,844],wide:[844,390]}
const [width,height]=widths[process.argv[3]||'desktop']
const {page,close,errors}=await open({width,height,touch:width<=844})
mkdirSync(out,{recursive:true})
try{
  await page.waitForFunction(()=>typeof window.Xeno==='function')
  const stamp=new Date('2026-12-12T10:00:00Z')
  await page.clock.install({time:stamp})
  await page.clock.pauseAt(new Date(+stamp+1000))
  const tick=async (n,dt=65)=>{for(let j=0;j<n;j++)await page.clock.fastForward(dt)}
  const capture=async name=>{
    assert(await page.locator('.playing').count())
    await page.screenshot({path:out+'/'+name+'.png'})
  }
  await page.locator('#start').click()
  await tick(2,17)
  await page.mouse.move(width*.52,height*.482)
  await tick(14)
  await capture('start')
  await tick(30)
  await capture('close')
  await tick(12)
  await capture('tell')
  await page.keyboard.down('f')
  await tick(4)
  await capture('auto')
  await page.keyboard.up('f')
  await page.keyboard.down('d')
  await page.keyboard.press('Space')
  await tick(12)
  await page.keyboard.up('d')
  await capture('right')
  await page.keyboard.down('a')
  await tick(40)
  await page.keyboard.up('a')
  await capture('left')
  await page.keyboard.press('e')
  await tick(10)
  await capture('pulse')
  assert.deepEqual(errors,[])
  console.log(out+' '+width+'x'+height+' OK')
} finally {await close()}
