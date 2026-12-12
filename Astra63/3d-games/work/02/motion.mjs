import {open} from './browser.mjs'
import {mkdirSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const dir='evidence/'+(process.argv[2]||'motion')
mkdirSync(dir,{recursive:true})
const {page,close,errors}=await open()
const images=[]
try{
  await page.waitForFunction(()=>typeof window.Xeno==='function')
  const stamp=new Date('2026-12-12T10:00:00Z')
  await page.clock.install({time:stamp})
  await page.clock.pauseAt(new Date(+stamp+1000))
  const tick=async(n,ms=33)=>{for(let i=0;i<n;i++)await page.clock.fastForward(ms)}
  async function shot(key){
    const path=dir+'/'+key+'.png'
    assert(await page.locator('.playing').count())
    // Pixel crop of the browser for reviewing articulation at native resolution.
    await page.screenshot({path,clip:{x:64,y:312,width:568,height:408}})
    images.push(path)
  }
  await page.locator('#start').click()
  await tick(2,17)
  await page.mouse.move(665,348)
  await tick(4)
  await shot('idle')
  await page.keyboard.down('w')
  await tick(4)
  await shot('runA')
  await tick(8)
  await shot('runB')
  await page.keyboard.up('w')
  await page.keyboard.down('d')
  await tick(5)
  await shot('strafe')
  await page.keyboard.up('d')
  await page.mouse.move(907,249)
  await page.mouse.down();await tick(2);await page.mouse.up()
  await shot('fire')
  await page.keyboard.press('r')
  await tick(10)
  await shot('reload')
  await tick(31)
  await page.keyboard.down('a')
  await page.keyboard.press('Space')
  await tick(3)
  await shot('dash')
  await page.keyboard.up('a')
  await tick(15)
  await shot('stop')
  assert.deepEqual(errors,[])
  console.log(images.length+' animation frames passed')
}finally{await close()}
execFileSync('magick',['montage',...images,'-tile','2x4','-geometry','426x306+1+1','-background','black',dir+'/contact.jpg'])
