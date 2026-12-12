// Independent keyboard walk from spawn to the café and the arcade. Compare unmodified frames.
import {openGame} from './browser.mjs'
import {loadImage,createCanvas} from '@napi-rs/canvas'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const dest='survey/'+(process.argv[2]||'walk006')
await mkdir(dest,{recursive:true})
const {page,errors,close}=await openGame()
const stages=[]
async function move(key,until){
  await page.keyboard.down(key)
  await page.waitForFunction(until,null,{timeout:9800})
  await page.keyboard.up(key)
}
async function still(name){
  const data=await page.evaluate(()=>{
    const {p,frame,audio,travel}=walkTest
    const levels={}
    for(let zone of audio.zones)levels[zone.type]=Math.max(zone.level,levels[zone.type]||0)
    return {p,travel,steps:audio.count,frame,sound:audio.ctx.state,levels}
  })
  stages.push({name,...data})
  return page.screenshot({path:dest+'/'+name+'.png'})
}
async function pair(id,x,y,w,h){
  const pixels=async buf=>{
    const ctx=createCanvas(w,h).getContext('2d')
    ctx.drawImage(await loadImage(buf),-x,-y)
    return ctx.getImageData(0,0,w,h).data
  }
  await page.waitForTimeout(605)
  const a=await pixels(await still(id+'A'))
  await page.waitForTimeout(696)
  const b=await pixels(await still(id+'B'))
  const [l,r]=stages.slice(-2)
  assert.equal(l.steps,r.steps)
  assert.equal(l.travel,r.travel)
  let changed=0
  for(let i=0;i<a.length;i+=4){
    const d=Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]))
    if(d>=36)changed++
  }
  r.compare={x,y,w,h,changed,threshold:36,percent:Math.round(changed/(w*h)*1e4)/100}
  console.log(id,r)
}
try{
  await page.click('#start')
  await move('w',()=>walkTest.p.z<10.66)
  await move('ArrowLeft',()=>walkTest.p.yaw>=1.47)
  await move('w',()=>walkTest.p.x<=-2.32)
  await pair('cat',470,222,372,305)
  await move('s',()=>walkTest.p.x>=-.084)
  await move('ArrowRight',()=>walkTest.p.yaw<.019)
  await move('w',()=>walkTest.p.z<=3.352)
  await move('ArrowRight',()=>walkTest.p.yaw<-1.56)
  await pair('arcade',446,332,454,114)
  assert.equal(stages[0].sound,'running')
  assert(stages[0].levels.cafe>stages[2].levels.cafe)
  assert(stages[2].levels.arcade>stages[0].levels.arcade)
  assert(stages[3].steps>stages[0].steps)
  assert.deepEqual(errors,[])
  await writeFile(dest+'/walk.json',JSON.stringify({stages,errors},null,2))
} catch(e) {
  await still('failed')
  throw e
}finally{await close()}
