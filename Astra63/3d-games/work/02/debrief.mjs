import {open} from './browser.mjs'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const out='evidence/'+process.argv[2]
mkdirSync(out,{recursive:true})
const {page,close,errors}=await open({width:320,height:568,touch:true})
try{
  await page.waitForFunction(()=>typeof window.Xeno==='function')
  const stamp=new Date('2026-12-12T10:00:00Z')
  await page.clock.install({time:stamp})
  await page.clock.pauseAt(new Date(+stamp+1000))
  const tick=async(n,dt=65)=>{for(let i=0;i<n;i++)await page.clock.fastForward(dt)}
  const snap=async name=>page.screenshot({path:out+'/'+name+'.png'})
  await page.locator('#start').tap();await tick(2,17)
  await page.keyboard.down('f')
  await tick(24)
  await snap('combo')
  await tick(270)
  await page.keyboard.up('f')
  assert.equal((await page.locator('h2').innerText()).toLowerCase(),'mission clear')
  await snap('small')
  for(const [w,h] of [[390,844],[640,480],[844,390],[568,320],[320,568]]){
    await page.setViewportSize({width:w,height:h})
    await tick(10)
    const box=await page.locator('[data-go=home]').boundingBox()
    console.log(w,h,box.y+box.height,'bottom')
    assert(box.y+box.height<=h)
    await snap(w+'x'+h)
  }
  await page.locator('[data-go=home]').tap()
  assert(await page.locator('#start').isVisible())
  assert.deepEqual(errors,[])
  console.log('Small-screen return home passed.')
}finally{await close()}
