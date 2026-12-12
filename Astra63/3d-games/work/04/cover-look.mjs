// Approach both shop roofs using keyboard controls.
import {openGame} from './browser.mjs'
import {writeFile,mkdir} from 'node:fs/promises'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const name=process.argv[2]||'cover017'
const folder='survey/'+name
await mkdir(folder)
const {page,errors,close}=await openGame(false,{preview:process.argv.includes('--preview')})
const stages=[]
async function capture(name){
  const s=await page.evaluate(()=>{
    const {audio,p,travel}=walkTest,t=audio.ctx.currentTime
    return {p,travel,t,steps:audio.count,rain:audio.rain.gain.value,cutoff:audio.roof.frequency.value}
  })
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
  await page.waitForTimeout(628)
  await capture('home')
  await go('w',()=>walkTest.p.z<10.408)
  await go('a',()=>walkTest.p.x<-2.682)
  await go('ArrowRight',()=>walkTest.p.yaw<-.582)
  await go('ArrowUp',()=>walkTest.p.pitch>.181)
  await page.waitForTimeout(628)
  await capture('under')
  await go('ArrowLeft',()=>walkTest.p.yaw>-.323)
  await go('ArrowDown',()=>walkTest.p.pitch<-.361)
  await capture('rain')
  await go('ArrowUp',()=>walkTest.p.pitch>=.173)
  await go('ArrowLeft',()=>walkTest.p.yaw>=.012)
  await go('d',()=>walkTest.p.x>-.024)
  await page.waitForTimeout(1069)
  await capture('street')
  await go('d',()=>walkTest.p.x>2.028)
  await go('ArrowLeft',()=>walkTest.p.yaw>.498)
  await page.waitForTimeout(678)
  await capture('bar')
  console.log(stages.map(({name,p,rain,cutoff})=>[name,p.x,p.z,rain,cutoff]))
  await writeFile(folder+'/data.json',JSON.stringify({stages,errors},null,2))
  assert.deepEqual(errors,[])
}finally{await close()}
