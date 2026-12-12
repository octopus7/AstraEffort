// Controlled combat captures. No test-only gameplay hooks or state edits.
import {open} from './browser.mjs'
import {execFileSync} from 'node:child_process'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const folder='evidence/'+(process.argv[2]||'brood')
mkdirSync(folder,{recursive:true})
const {page,close,errors}=await open()
const imgs=[]
try{
  await page.waitForFunction(()=>typeof window.Xeno==='function')
  const stamp=new Date('2026-12-12T10:00:00Z')
  await page.clock.install({time:stamp})
  await page.clock.pauseAt(new Date(+stamp+1000))
  const advance=async(n,dt=65)=>{for(let j=0;j<n;j++)await page.clock.fastForward(dt)}
  async function snap(id){
    const path=folder+'/'+id+'.png'
    assert(await page.locator('.playing').count())
    await page.screenshot({path})
    imgs.push(path)
  }
  for(const [index,name,ticks] of [[0,'skitter',[21,48,54]],[1,'wisp',[23,32,36]],[2,'raptor',[18,31,38]],[4,'titan',[10,39,70]]]){
    await page.locator('#missions').click()
    await page.locator('.mission').nth(index).click()
    await advance(2,17)
    await page.mouse.move(930,440)
    let elapsed=0
    for(const t of ticks){
      await advance(t-elapsed)
      await snap(name+t)
      elapsed=t
    }
    await page.keyboard.press('Escape')
    await page.locator('[data-go=home]').click()
  }
  assert.deepEqual(errors,[])
  console.log('Captured',imgs.length,'gameplay frames')
}finally{await close()}
execFileSync('magick',['montage',...imgs,'-tile','3x4','-geometry','430x242+1+1','-background','black',folder+'/contact.jpg'])
