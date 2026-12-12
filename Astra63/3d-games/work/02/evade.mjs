import {open} from './browser.mjs'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const dir='evidence/'+process.argv[2]
mkdirSync(dir,{recursive:true})
const {page,close,errors}=await open()
try{
  await page.waitForFunction(()=>typeof window.Xeno==='function')
  const stamp=new Date('2026-12-12T10:00:00Z')
  await page.clock.install({time:stamp})
  await page.clock.pauseAt(new Date(+stamp+1000))
  const tick=async(n,dt=65)=>{for(let i=0;i<n;i++)await page.clock.fastForward(dt)}
  const snap=async name=>page.screenshot({path:dir+'/'+name+'.png'})
  await page.locator('#missions').click()
  await page.locator('.mission').nth(2).click()
  await tick(2,17)
  await page.mouse.move(879,446)
  await tick(35)
  await page.keyboard.down('f')
  await tick(143)
  await snap('telegraph')
  await page.keyboard.down('d')
  await page.keyboard.down('s')
  await page.keyboard.press('Space')
  await tick(2)
  await page.keyboard.up('s')
  await page.keyboard.up('d')
  await tick(15)
  await snap('dodge')
  await tick(14)
  await snap('safe')
  await page.keyboard.up('f')
  assert(await page.locator('.playing').count())
  assert.deepEqual(errors,[])
  console.log('Viridia diagonal dash at step 178 followed by root strike. No browser errors.')
}finally{await close()}
