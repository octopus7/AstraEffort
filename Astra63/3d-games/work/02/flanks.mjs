import {open} from './browser.mjs'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const {page,close,errors}=await open()
const dir='evidence/'+(process.argv[2]||'flanks')
mkdirSync(dir,{recursive:true})
try{
  await page.waitForFunction(()=>typeof window.Xeno==='function')
  const stamp=new Date('2026-12-12T10:00:00Z')
  await page.clock.install({time:stamp})
  await page.clock.pauseAt(new Date(+stamp+1000))
  const tick=async(n,dt=65)=>{for(let i=0;i<n;i++)await page.clock.fastForward(dt)}
  async function snap(i,type){
    assert(await page.locator('.playing').count())
    await page.screenshot({path:dir+'/'+type+i+'.png'})
  }
  for(let i=0;i<5;i++){
    await page.locator('#missions').click()
    await page.locator('.mission').nth(i).click()
    await tick(2,17)
    await page.keyboard.down('d')
    await tick(22)
    await page.keyboard.up('d')
    await snap(i,'right')
    await page.keyboard.down('w')
    await tick(24)
    await page.keyboard.up('w')
    await snap(i,'front')
    await page.keyboard.down('a')
    await page.keyboard.down('f')
    await tick(42)
    await page.keyboard.up('a')
    await page.keyboard.up('f')
    await snap(i,'left')
    await page.keyboard.press('Escape')
    await page.locator('[data-go=home]').click()
    console.log('Flanks',i,'OK')
  }
  assert.deepEqual(errors,[])
}finally{await close()}
