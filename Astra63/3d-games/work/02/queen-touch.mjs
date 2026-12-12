// Reach the first queen volley with F + strafing, keeping Pulse for the warning.
import {open} from './browser.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const dir='evidence/'+process.argv[2]
mkdirSync(dir,{recursive:true})
const {page,close,errors}=await open({width:390,height:844,touch:true})
try{
  await page.waitForFunction(()=>typeof window.Xeno==='function')
  const stamp=new Date('2026-12-12T10:00:00Z')
  await page.clock.install({time:stamp})
  await page.clock.pauseAt(new Date(+stamp+1000))
  const tick=async(n,dt=65)=>{for(let i=0;i<n;i++)await page.clock.fastForward(dt)}
  const snap=async name=>page.screenshot({path:dir+'/'+name+'.png'})
  await page.locator('#missions').tap()
  await snap('menu')
  await page.locator('.mission').nth(3).tap()
  await tick(2,17)
  await tick(16)
  await page.keyboard.down('f')
  for(let j=0;j<=8;j++){
    const key=j%2?'d':'a'
    await page.keyboard.down(key)
    if(j===1)await page.locator('#nova').tap()
    await tick(j===8?11:21)
    await page.keyboard.up(key)
  }
  await page.keyboard.up('f')
  await snap('armed')
  await page.locator('#nova').tap()
  await tick(3)
  await snap('pulse')
  await tick(11)
  await snap('interrupted')
  await page.locator('#dodge').tap()
  await tick(4)
  await snap('dash')
  await page.locator('#pausegame').tap()
  assert.equal((await page.locator('h2').innerText()).toLowerCase(),'paused')
  await page.locator('[data-go=retry]').tap()
  await tick(5)
  assert(await page.locator('.playing').count())
  await snap('retry')
  assert.deepEqual(errors,[])
  writeFileSync(dir+'/report.json',JSON.stringify({inputs:['mission tap','F + A/D','pulse tap twice','dash tap','pause tap','retry tap'],errors},null,2)+'\n')
  console.log('Hiveworld portrait touch inputs complete')
}finally{await close()}
