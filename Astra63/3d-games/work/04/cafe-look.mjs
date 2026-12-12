// Walk to the café cat, then inspect the machine and pastry counter.
import {openGame} from './browser.mjs'
import {writeFile,mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const name=process.argv[2]||'cafe016'
const folder='survey/'+name
await mkdir(folder)
const {page,errors,close}=await openGame(false,{preview:process.argv.includes('--preview')})
const stages=[]
async function capture(name){
  const s=await page.evaluate(()=>{const {p,travel,audio}=walkTest;const {x,z,walk,level,pan,serial,calm}=audio.zones.find(a=>a.type==='tabby');return {p,travel,low:walkTest.crouched,calm,time:audio.ctx.currentTime,steps:audio.count,cat:{x,z,walk,level,pan:pan.pan.value,serial}}})
  await page.screenshot({path:folder+'/'+name+'.png'})
  stages.push({...s,name})
}
async function go(k,cond){
  await page.keyboard.down(k)
  await page.waitForFunction(cond,null,{timeout:17000})
  await page.keyboard.up(k)
}
try{

  await page.click('#start')
  await go('w',()=>walkTest.p.z<=10.139)
  await go('a',()=>walkTest.p.x<=-2.117)
  await go('ArrowLeft',()=>walkTest.p.yaw>=1.733)
  await go('ArrowDown',()=>walkTest.p.pitch<=-.119)
  await capture('window')
  await go('w',()=>walkTest.p.x<=-2.65)
  await go('ArrowRight',()=>walkTest.p.yaw<1.345)
  await capture('cat')
  await page.keyboard.press('c')
  await go('ArrowUp',()=>walkTest.p.pitch>.708)
  await page.waitForTimeout(300)
  await capture('lookDown')
  await page.keyboard.press('c')
  await go('ArrowDown',()=>walkTest.p.pitch<-.12)
  await go('ArrowLeft',()=>walkTest.p.yaw>2.25)
  await capture('counter')
  await go('s',()=>walkTest.p.x>=-1.755)
  await go('d',()=>walkTest.p.z<8.36)
  await go('ArrowRight',()=>walkTest.p.yaw<=1.561)
  if(await page.evaluate(()=>walkTest.p.x>-2.16))await go('w',()=>walkTest.p.x<-2.16)
  await capture('espresso')
  await go('ArrowDown',()=>walkTest.p.pitch<=-.259)
  await capture('display')
  await writeFile(folder+'/data.json',JSON.stringify({stages,errors},null,2))
  console.log(stages.map(v=>[v.name,v.p.x,v.p.z]))
  assert.deepEqual(errors,[])
}finally{await close()}
