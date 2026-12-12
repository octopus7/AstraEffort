// Test the west market wall and a real page reload in a new, disposable Chrome profile.
import {openGame} from './browser.mjs'
import {writeFile,mkdir,readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const folder='survey/'+process.argv[2]
await mkdir(folder)
const {x,z,yaw,pitch}=JSON.parse(await readFile('survey/tide027/summary.json')).stages.find(o=>o.name==='wall').p
const {page,errors,close}=await openGame(true,{setup:page=>page.addInitScript(spot=>{
  if(!sessionStorage.getItem('seed')){
    localStorage.setItem('astra:neon-walk:1:spot',JSON.stringify(spot))
    sessionStorage.setItem('seed','yes')
  }
},[x,z,yaw,pitch,false])})
const checks=[]
async function shot(name){
  const state=await page.evaluate(()=>{
    const {p,playing,audio,travel,crouched}=walkTest
    return {p,playing,travel,crouched,muted:audio.muted,ctx:audio.ctx?.state||'none',
      rings:audio.zones.filter(z=>z.type==='glass').map(z=>z.serial),saved:localStorage.getItem('astra:neon-walk:1:spot')}
  })
  checks.push({name,...state})
  await page.screenshot({path:folder+'/'+name+'.png'})
  return state
}
try{
  await page.locator('#start').tap()
  const session=await page.context().newCDPSession(page)
  const drag=(type,...points)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:points})
  await drag('touchStart',{x:110,y:718,id:1})
  await drag('touchMove',{x:110,y:631,id:1})
  await page.waitForTimeout(1448)
  await drag('touchEnd')
  const wall=await shot('wall')
  assert(wall.p.x> -30.76&&wall.p.x< -30.74&&wall.rings.every(n=>n>0))
  await page.locator('#crouch').tap()
  await page.locator('#sound').tap()
  await page.waitForTimeout(631)
  const low=await shot('low')
  await page.locator('#pause').tap()
  await page.reload()
  await page.waitForFunction(()=>window.walkTest&&walkTest.frame>8)
  const saved=await shot('reload')
  assert.equal(saved.ctx,'none')
  assert(!saved.playing&&saved.muted&&saved.crouched&&low.p.x===saved.p.x&&low.p.z===saved.p.z)
  await page.locator('#start').tap()
  await page.waitForTimeout(753)
  const resumed=await shot('resume')
  assert(resumed.playing&&resumed.ctx==='running'&&resumed.muted&&resumed.crouched&&resumed.p.y<.65)
  await page.locator('#sound').tap()
  await page.locator('#crouch').tap()
  await drag('touchStart',{x:110,y:621,id:2})
  await drag('touchMove',{x:110,y:701,id:2})
  await page.waitForTimeout(1311)
  await drag('touchEnd')
  const again=await shot('back')
  assert(again.travel>1.7&&again.playing&&!again.muted&&!again.crouched)
  await page.locator('#pause').tap()
  await page.locator('#home').tap()
  await page.waitForTimeout(361)
  const entry=await shot('entry')
  assert(entry.p.x===-.34&&entry.p.z===16.07&&entry.saved===null&&entry.playing)
  assert.deepEqual(errors,[])
}finally{
  await writeFile(folder+'/checks.json',JSON.stringify({checks,errors},null,2))
  console.log(checks)
  await close()
}
