// Two boss missions, same inputs and timestamps across each comparison.
import {open} from './browser.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const dir='evidence/'+process.argv[2],last=Number(process.argv[3])===5,portrait=process.argv[4]==='phone'
mkdirSync(dir,{recursive:true})
const {page,close,errors}=await open(portrait?{width:390,height:844,touch:true}:{})
const imgs=[],frames=last?
  {51:'first',116:'clear1',142:'second',184:'strike1',239:'abduct',268:'clear2',302:'regent',331:'charge',337:'warning',346:'blast',354:'advance',375:'fan',383:'wall',397:'cross',405:'phase',430:'rage',441:'salvo',458:'fallen',474:'opening',484:'clear',492:'final'}:
  {33:'flank',51:'first',127:'clear1',162:'arrival',183:'strike',195:'warning',205:'impact',213:'fan',226:'cross',240:'phase',252:'rage',265:'salvo',278:'danger',287:'volley',306:'fallen',327:'clear',349:'final'}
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
  await page.locator('.mission').nth(last?4:3).click()
  await tick(2,17)
  await page.mouse.move(portrait?204:665,portrait?380:348)
  await tick(16)
  await snap('entry')
  await page.keyboard.down('f')
  let idx=16
  for(let j=0;j<40;j++){
    const key=j%2?'d':'a'
    await page.keyboard.down(key)
    if(j%6===1)await page.keyboard.press('e')
    for(let i=0;i<21;i++){
      await tick(1)
      if(frames[++idx]&&await page.locator('.playing').count())await snap(frames[idx])
    }
    await page.keyboard.up(key)
    if(!await page.locator('.playing').count())break
  }
  await page.keyboard.up('f')
  const result=(await page.locator('h2').innerText({timeout:2000})).toLowerCase()
  const stats=(await page.locator('.stats').innerText()).replaceAll('\n',' ')
  assert.equal(result,last?'haven saved':'mission clear')
  assert.deepEqual(errors,[])
  const report={result,stats,frames:imgs.length,errors}
  writeFileSync(dir+'/report.json',JSON.stringify(report,null,2)+'\n')
  console.log(report)
  execFileSync('magick',['montage',...imgs,'-tile',portrait?'6x':'3x','-geometry',portrait?'182x395+1+1':'408x230+1+1','-background','black',dir+'/contact.jpg'])
}finally{await close()}
