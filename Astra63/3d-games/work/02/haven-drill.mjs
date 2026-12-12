// Compare the first incoming wall with a stationary marine, a dash and Pulse.
// No game state access. Keyboard movement and F reach the third wave on mobile.
import {open} from './browser.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const mode=process.argv[3],dir='evidence/'+process.argv[2]+'-'+mode
assert(['hold','dash','pulse','walk'].includes(mode))
mkdirSync(dir,{recursive:true})
const {page,close,errors}=await open({touch:true,width:390,height:844})
try{
  await page.waitForFunction(()=>typeof window.Xeno==='function')
  const stamp=new Date('2026-12-12T10:00:00Z')
  await page.clock.install({time:stamp})
  await page.clock.pauseAt(new Date(+stamp+1000))
  const tick=async(n,dt=65)=>{for(let i=0;i<n;i++)await page.clock.fastForward(dt)}
  const snap=async name=>{
    assert(await page.locator('.playing').count())
    await page.screenshot({path:dir+'/'+name+'.png'})
  }
  await page.locator('#missions').tap()
  await page.locator('.mission').nth(4).tap()
  await tick(2,17)
  await tick(16)
  await page.keyboard.down('f')
  for(let j=0;j<=15;j++){
    const key=j%2?'d':'a'
    await page.keyboard.down(key)
    if(j%6===1&&!(j===13&&mode==='pulse'))await page.locator('#nova').tap()
    await tick(j===15?10:21)
    await page.keyboard.up(key)
  }
  await snap('lock')
  if(mode==='dash')await page.locator('#dodge').tap()
  if(mode==='walk')await page.keyboard.down('d')
  await tick(9)
  if(mode==='walk')await page.keyboard.up('d')
  await snap('incoming')
  await tick(4)
  await snap('approach')
  if(mode==='pulse')await page.locator('#nova').tap()
  await tick(5)
  await snap('near')
  await tick(8)
  await snap('passed')
  await page.keyboard.up('f')
  await page.locator('#pausegame').tap()
  assert.equal((await page.locator('h2').innerText()).toLowerCase(),'paused')
  await page.locator('[data-go=retry]').tap()
  await tick(2,17)
  await snap('retry')
  assert.deepEqual(errors,[])
  writeFileSync(dir+'/report.json',JSON.stringify({mode,touch:true,errors},null,2)+'\n')
  console.log(mode,'completed')
}finally{await close()}
