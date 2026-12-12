// Capture the unedited browser viewport. Stepped browser time keeps
// the formation comparable even when other games share this machine's GPU.
import {open} from './browser.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const round=Number(process.argv[2])
const mission=Number(process.argv[3]||1)
assert(Number.isInteger(round)&&round>0,'Pass the round number')
assert(Number.isInteger(mission)&&mission>=1&&mission<=5,'Mission must be 1-5')
const {page,close,errors}=await open()
try{
  await page.waitForFunction(()=>typeof window.Xeno==='function')
  const stamp=new Date('2026-12-12T10:00:00.000Z')
  await page.clock.install({time:stamp})
  await page.clock.pauseAt(new Date(+stamp+1000))
  if(mission===1)await page.locator('#start').click()
  else{
    await page.locator('#missions').click()
    await page.locator('.mission').nth(mission-1).click()
  }
  for(let j=0;j<2;j++)await page.clock.fastForward(17)
  assert(await page.locator('.playing').count())
  const [x,y]=mission===2?[665,180]:mission===3?[582,389]:mission===5?[621,370]:[665,348]
  await page.mouse.move(x,y)
  for(let j=0;j<14;j++)await page.clock.fastForward(65)
  await page.mouse.down()
  await page.clock.fastForward(33)
  await page.mouse.up()
  assert(await page.locator('.playing').count())
  assert.equal(errors.length,0)
  const png=await page.screenshot()
  mkdirSync('progress',{recursive:true})
  const name='progress/'+String(round).padStart(3,'0')+'.png'
  writeFileSync(name,png,{flag:'wx'})
  console.log('Saved',name,png.length)
}finally{await close()}
