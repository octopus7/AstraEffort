// Reproduce score gains, lost momentum and intermission on an unmodified game.
import {open} from './browser.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const dir='evidence/'+process.argv[2],portrait=process.argv[3]==='phone'
mkdirSync(dir,{recursive:true})
const {page,close,errors}=await open(portrait?{touch:true,width:390,height:844}:{})
const snaps=[]
try{
  await page.waitForFunction(()=>typeof window.Xeno==='function')
  const stamp=new Date('2026-12-12T10:00:00Z')
  await page.clock.install({time:stamp})
  await page.clock.pauseAt(new Date(+stamp+1000))
  const tick=async(n,dt=65)=>{for(let i=0;i<n;i++)await page.clock.fastForward(dt)}
  const snap=async name=>{
    const path=dir+'/'+name+'.png'
    await page.screenshot({path})
    snaps.push(path)
  }
  await page.locator('#start').click()
  await tick(2,17)
  await page.mouse.move(portrait?194:665,portrait?402:348)
  await tick(14)
  await page.mouse.down();await tick(1,33);await page.mouse.up()
  await snap('start')
  await page.keyboard.down('f')
  const times={4:'one',10:'two',15:'three',23:'four',38:'clock',59:'five',70:'last',80:'break',92:'break2',109:'second',132:'twoMore',161:'capped'}
  for(let n=1;n<=300;n++){
    await tick(1)
    if(times[n])await snap(times[n])
    if(n%10===0&&!await page.locator('.playing').count())break
  }
  await page.keyboard.up('f')
  const header=(await page.locator('h2').innerText({timeout:2000})).toLowerCase()
  await snap('clear')
  assert.equal(header,'mission clear')
  const stats=(await page.locator('.stats').innerText()).replaceAll('\n',' ')
  await page.locator('[data-go=next]').click()
  await tick(2,17)
  await tick(12)
  await snap('moon')
  await page.keyboard.press('p')
  await snap('pause')
  assert.deepEqual(errors,[])
  const log={header,stats,frames:snaps.length,errors}
  writeFileSync(dir+'/report.json',JSON.stringify(log,null,2)+'\n')
  console.log(log)
  execFileSync('magick',['montage',...snaps,'-tile','4x','-geometry',portrait?'198x420+1+1':'368x207+1+1','-background','black',dir+'/contact.jpg'])
}finally{await close()}
