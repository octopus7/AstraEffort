// Browser-only Viridia comparison. Wait for the first Raptor's lunge,
// hold the line, and check both flanks on replay.
import {open} from './browser.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const dir='evidence/'+process.argv[2],portrait=process.argv[3]==='phone'
mkdirSync(dir,{recursive:true})
const {page,close,errors}=await open(portrait?{width:390,height:844,touch:true}:{})
const imgs=[]
try{
  await page.waitForFunction(()=>typeof window.Xeno==='function')
  const stamp=new Date('2026-12-12T10:00:00Z')
  await page.clock.install({time:stamp})
  await page.clock.pauseAt(new Date(+stamp+1000))
  const tick=async(n,dt=65)=>{for(let i=0;i<n;i++)await page.clock.fastForward(dt)}
  async function snap(name){
    assert(await page.locator('.playing').count(),name)
    const path=dir+'/'+name+'.png'
    await page.screenshot({path})
    imgs.push(path)
  }
  await page.locator('#missions').click()
  await page.locator('.mission').nth(2).click()
  await tick(2,17)
  await page.mouse.move(portrait?250:879,portrait?430:446)
  await tick(6);await snap('entry')
  await tick(9);await snap('start')
  await tick(17);await snap('close')
  await tick(3)
  await page.keyboard.down('f')
  let t=35
  for(const [time,name] of [[89,'threat'],[99,'strike'],[111,'recovery'],[132,'wave'],[155,'unsealed'],[178,'second'],[223,'titan'],[293,'alone'],[344,'unlock'],[355,'open'],[370,'gate']]){
    if(t===178){
      await tick(17)
      await page.screenshot({path:dir+'/thorn.png'})
      await tick(14)
      await page.screenshot({path:dir+'/retracted.png'})
      t+=31
    }
    await tick(time-t)
    await snap(name);t=time
  }
  await tick(15)
  await page.keyboard.up('f')
  const result=(await page.locator('h2').innerText({timeout:2000})).toLowerCase()
  const stats=(await page.locator('.stats').innerText()).replaceAll('\n',' ')
  assert.equal(result,'mission clear')
  await page.locator('[data-go=retry]').click()
  await tick(2,17)
  await page.keyboard.down('d')
  await tick(22)
  await page.keyboard.up('d')
  await snap('right')
  await page.keyboard.down('w')
  await tick(24)
  await page.keyboard.up('w')
  await snap('front')
  await page.keyboard.down('a')
  await page.keyboard.down('f')
  await tick(40)
  await page.keyboard.press('Space')
  await tick(12)
  await page.keyboard.up('a')
  await page.keyboard.up('f')
  await snap('left')
  await page.keyboard.press('e')
  await tick(9)
  await snap('pulse')
  assert.deepEqual(errors,[])
  const report={result,stats,frames:imgs.length,errors}
  writeFileSync(dir+'/report.json',JSON.stringify(report,null,2)+'\n')
  console.log(report)
  execFileSync('magick',['montage',...imgs,'-tile',portrait?'6x3':'3x6','-geometry',portrait?'182x395+1+1':'390x220+1+1','-background','black',dir+'/contact.jpg'])
}finally{await close()}
