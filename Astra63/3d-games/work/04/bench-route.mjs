import assert from 'node:assert/strict'
import {openGame} from './browser.mjs'
import {mkdir,writeFile} from 'node:fs/promises'
const {page:p,errors,close}=await openGame()
const folder='survey/'+(process.argv[2]||'walk005')
await mkdir(folder,{recursive:true})
const stages={}
async function stage(name){
  const state=await p.evaluate(()=>({p:walkTest.p,travel:walkTest.travel,steps:walkTest.audio.count,seated:!!walkTest.rest.seated,rail:walkTest.audio.railState}))
  await p.screenshot({path:folder+'/'+name+'.png'})
  console.log(name,state)
  stages[name]=state
}
async function go(key,until,max=11000){
  await p.keyboard.down(key)
  await p.waitForFunction(until,null,{timeout:max})
  await p.keyboard.up(key)
}
try{
  await p.click('#start')
  await go('ArrowRight',()=>walkTest.p.yaw<.018)
  await go('w',()=>walkTest.p.z<= -20.05,26500)
  await stage('approach')
  await go('w',()=>walkTest.p.z< -25.93)
  await go('d',()=>walkTest.p.x>=8.16)
  await go('s',()=>walkTest.p.z> -24.286)
  await stage('ready')
  assert(await p.isVisible('#sit'))
  await p.keyboard.press('e')
  await p.waitForFunction(()=>walkTest.rest.seated&&!walkTest.rest.motion&&walkTest.rest.ready,null,{timeout:3000})
  await p.locator('#sit').waitFor({state:'hidden'})
  await stage('rest')
  await p.waitForFunction(()=>Math.abs(walkTest.audio.railState.center)<10,null,{timeout:24500})
  await stage('train')
  assert(stages.ready.travel===stages.train.travel)
  assert(stages.ready.steps===stages.train.steps)
  await p.keyboard.press('e')
  await p.waitForFunction(()=>!walkTest.rest.seated&&!walkTest.rest.motion)
  await stage('stand')
  assert(Math.hypot(stages.stand.p.x-stages.ready.p.x,stages.stand.p.z-stages.ready.p.z)<.005)
  await go('w',()=>walkTest.p.z< -26.18)
  await go('ArrowRight',()=>walkTest.p.yaw<.017)
  await go('d',()=>walkTest.p.x>20)
  await stage('pastTrees')
  assert(!errors.length)
  await writeFile(folder+'/walk.json',JSON.stringify(stages,null,2))
} catch(e) {
  await stage('fail')
  throw e
}finally{await close()}
