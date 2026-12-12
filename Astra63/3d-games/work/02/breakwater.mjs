// Repeat the same Earth defense using browser controls and a stepped clock.
import {open} from './browser.mjs'
import {mkdirSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const dir='evidence/'+process.argv[2]
mkdirSync(dir,{recursive:true})
const {page,close,errors}=await open()
const imgs=[]
try{
  await page.waitForFunction(()=>typeof window.Xeno==='function')
  const stamp=new Date('2026-12-12T10:00:00Z')
  await page.clock.install({time:stamp})
  await page.clock.pauseAt(new Date(+stamp+1000))
  const tick=async(n,dt=65)=>{for(let i=0;i<n;i++)await page.clock.fastForward(dt)}
  async function snap(name){
    assert(await page.locator('.playing').count())
    const path=dir+'/'+name+'.png'
    await page.screenshot({path})
    imgs.push(path)
  }
  await page.locator('#start').click()
  await tick(2,17)
  await page.mouse.move(665,348)
  await tick(16)
  await snap('approach')
  await page.keyboard.down('f')
  let t=16
  for(const [time,name] of [[42,'escort'],[86,'clear1'],[145,'second'],[217,'boarding'],[239,'launch'],[252,'takeoff'],[268,'departure']]){
    await tick(time-t)
    await snap(name)
    t=time
  }
  await tick(15)
  await page.keyboard.up('f')
  assert.equal((await page.locator('h2').innerText({timeout:2000})).toLowerCase(),'mission clear')
  console.log('Earth clear', (await page.locator('.stats').innerText()).replaceAll('\n',' '))
  await page.locator('[data-go=retry]').click()
  await tick(2,17)
  await page.keyboard.down('d')
  await tick(24)
  await page.keyboard.up('d')
  await snap('right')
  await page.keyboard.down('a')
  await page.keyboard.down('f')
  await page.keyboard.press('Space')
  await tick(46)
  await page.keyboard.up('a')
  await page.keyboard.up('f')
  await snap('left')
  assert.deepEqual(errors,[])
  execFileSync('magick',['montage',...imgs,'-tile','2x5','-geometry','502x282+1+1','-background','black',dir+'/contact.jpg'])
  console.log('Captured',imgs.length,'Earth frames, no Chrome errors')
}finally{await close()}
