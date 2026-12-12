import {openGame} from './browser.mjs'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const dir='survey/'+process.argv[2]
await mkdir(dir)
const {page,errors,close}=await openGame(false,{preview:process.argv.includes('--preview')})
const frames=[]
async function key(k,f){
  await page.keyboard.down(k)
  await page.waitForFunction(f,null,{timeout:6500})
  await page.keyboard.up(k)
}
async function snap(label){
  const state=await page.evaluate(()=>{
    const {p,travel,audio}=walkTest
    const sources=audio.zones.filter(e=>e.type==='kitchen').sort((a,b)=>b.level-a.level)
    return {p,travel,steps:audio.count,kitchen:sources[0].level,pan:sources[0].pan.pan.value}
  })
  await page.screenshot({path:dir+'/'+label+'.png'})
  frames.push({label,...state})
}
try{
  await page.click('#start')
  await key('w',()=>walkTest.p.z<=10.49)
  await key('d',()=>walkTest.p.x>2.08)
  await key('ArrowRight',()=>walkTest.p.yaw<-1.559)
  await key('ArrowDown',()=>walkTest.p.pitch<-.322)
  await page.waitForTimeout(410)
  await snap('center')
  await key('ArrowLeft',()=>walkTest.p.yaw>-1.15)
  await snap('side')
  await key('ArrowRight',()=>walkTest.p.yaw<-1.974)
  await snap('pot')
  await page.keyboard.press('c')
  await key('ArrowUp',()=>walkTest.p.pitch>.45)
  await page.waitForTimeout(511)
  await snap('low')
  console.log(JSON.stringify(frames))
  assert(frames[0].kitchen>.49&&frames[0].travel>7.8&&frames[0].steps>=8)
  assert.deepEqual(errors,[])
  await writeFile(dir+'/route.json',JSON.stringify({frames,errors},null,2))
}finally{await close()}
