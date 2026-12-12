// Keyboard-only path from the default entrance. No camera overrides or stored position.
import {openGame} from './browser.mjs'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const {page,errors,close}=await openGame()
const route=[]
async function checkpoint(name){
  const s=await page.evaluate(()=>{
    const {audio,travel,p,frame,crouched}=walkTest,a=audio.zones.find(v=>v.type==='clack')
    return {p,frame,travel,crouched,steps:audio.count,surface:audio.surface,t:audio.ctx.currentTime,n:a.serial,age:audio.ctx.currentTime-a.struck}
  })
  route.push({name,...s})
  return s
}
async function go(k,f){
  await page.keyboard.down(k)
  await page.waitForFunction(f,null,{timeout:11200})
  await page.keyboard.up(k)
}
try{
  await page.click('#start')
  await checkpoint('entry')
  await go('ArrowLeft',()=>walkTest.p.yaw>=3.116)
  await go('w',()=>walkTest.p.z>24.731)
  await checkpoint('gate')
  await go('ArrowDown',()=>walkTest.p.pitch<-.251)
  await go('d',()=>walkTest.p.x< -8.121)
  await checkpoint('arrived')
  await page.waitForFunction(()=>{
    const a=walkTest.audio,k=a.zones.find(z=>z.type==='clack')
    return k.serial>=2&&a.ctx.currentTime-k.struck>.599
  },null,{timeout:11000})
  const near=await checkpoint('water')
  const picture=await page.screenshot()
  assert(near.surface==='stone'&&near.age<.94&&near.n===2)
  await page.keyboard.press('c')
  await page.waitForTimeout(715)
  const low=await checkpoint('crouch')
  assert(low.p.y<.7)
  await page.keyboard.press('c')
  await page.waitForTimeout(690)
  await go('d',()=>walkTest.p.x< -20.864)
  await checkpoint('west entrance')
  await go('s',()=>walkTest.p.z<17.125)
  const end=await checkpoint('back in town')
  assert(end.travel>34&&end.steps>=34)
  assert.deepEqual(errors,[])
  const dir='survey/'+process.argv[2]
  await mkdir(dir)
  await writeFile(dir+'/walk.json',JSON.stringify({route,errors},null,2),{flag:'wx'})
  await writeFile(dir+'/pour.png',picture,{flag:'wx'})
}finally{console.log(JSON.stringify(route));await close()}
