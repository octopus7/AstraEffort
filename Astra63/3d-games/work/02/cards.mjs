// Rebuild the five menu thumbnails from live WebGL frames. HUD hidden for
// menu artwork only. Progress takes full viewport PNGs via capture.mjs.
import {open} from './browser.mjs'
import {mkdirSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const dir='evidence/'+(process.argv[2]||'cards')
mkdirSync(dir,{recursive:true})
const {page,close,errors}=await open()
try{
  await page.waitForFunction(()=>typeof window.Xeno==='function')
  const stamp=new Date('2026-12-12T10:00:00Z')
  await page.clock.install({time:stamp})
  await page.clock.pauseAt(new Date(+stamp+1000))
  const advance=async(n,dt=65)=>{for(let j=0;j<n;j++)await page.clock.fastForward(dt)}
  for(let i=0;i<5;i++){
    await page.locator('#missions').click()
    await page.locator('.mission').nth(i).click()
    await advance(2,17)
    await page.mouse.move(665,348)
    await advance([15,11,6,11,5][i])
    assert(await page.locator('.playing').count())
    const name=dir+'/scene'+i+'.png',x=[160,541,164,522,327][i]
    await page.screenshot({path:name,style:'#overlay,#tools{visibility:hidden}'})
    const crop=i===1||i===3?'540x587':'662x720'
    execFileSync('magick',[name,'-crop',crop+'+'+x+'+0','+repage','-resize','406x','-quality',i===4?'69':'74','-define','webp:method=6',dir+'/map'+i+'.webp'])
    await page.keyboard.press('Escape')
    await page.locator('[data-go=home]').click()
  }
  assert.deepEqual(errors,[])
  console.log('Five WebGL thumbnails rendered in '+dir)
  execFileSync('magick',['montage',...[0,1,2,3,4].map(i=>dir+'/map'+i+'.webp'),'-tile','5x1','-geometry','224x244+2+2','-background','black',dir+'/contact.jpg'])
}finally{await close()}
