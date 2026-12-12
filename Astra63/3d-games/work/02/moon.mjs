// Play Tranquility Base from Mission Select with normal browser input.
// Keep times fixed to compare sightlines, relay attacks and mission completion.
import {open} from './browser.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const dir='evidence/'+process.argv[2]
const portrait=process.argv[3]==='mobile'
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
  async function start(){
    await tick(2,17)
    await page.mouse.move(portrait?250:879,portrait?430:446)
    await tick(15)
    await snap('start'+(imgs.length?'Again':''))
  }
  await page.locator('#missions').click()
  await page.locator('.mission').nth(1).click()
  await start()
  await tick(17)
  await snap('wings')
  await tick(3)
  await page.keyboard.down('f')
  let t=35
  for(const [time,name] of [[71,'warning'],[85,'lock'],[92,'impact'],[117,'interlude'],[156,'reinforcements'],[230,'titan'],[291,'last'],[309,'restoring'],[326,'online']]){
    await tick(time-t)
    await snap(name);t=time
  }
  await tick(10)
  await page.keyboard.up('f')
  const result=(await page.locator('h2').innerText({timeout:2000})).toLowerCase()
  const stats=(await page.locator('.stats').innerText()).replaceAll('\n',' ')
  assert.equal(result,'mission clear')
  await page.locator('[data-go=retry]').click()
  await start()
  await page.keyboard.down('f')
  await tick(56)
  await snap('timing')
  await page.keyboard.press('e')
  await tick(6)
  await snap('pulse')
  await tick(20)
  await snap('safe')
  await page.keyboard.down('d')
  await page.keyboard.press('Space')
  await tick(16)
  await page.keyboard.up('d')
  await snap('right')
  await page.keyboard.down('a')
  await tick(41)
  await page.keyboard.up('a')
  await page.keyboard.up('f')
  await snap('left')
  assert.deepEqual(errors,[])
  const report={result,stats,frames:imgs.length,errors}
  writeFileSync(dir+'/report.json',JSON.stringify(report,null,2)+'\n')
  console.log(report)
  execFileSync('magick',['montage',...imgs,'-tile',portrait?'6x3':'3x6','-geometry',portrait?'182x390+1+1':'384x216+1+1','-background','black',dir+'/contact.jpg'])
}finally{await close()}
