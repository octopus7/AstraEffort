// Keyboard walk from the shops to the canal. Observe a whole westbound crossing,
 // compare two still views without train occlusion, then look back at the lane.
import {openGame} from './browser.mjs'
import {writeFile,mkdir} from 'node:fs/promises'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import assert from 'node:assert/strict'
const dest='survey/'+(process.argv[2]||'moon020')
await mkdir(dest)
const {page,errors,close}=await openGame()
const stages=[]
async function go(key,condition){
  await page.keyboard.down(key)
  await page.waitForFunction(condition,null,{timeout:32000})
  await page.keyboard.up(key)
}
async function capture(name){
  const info=await page.evaluate(()=>{
    const {p,travel,audio,frame}=walkTest
    return {p,travel,steps:audio.count,frame,t:audio.ctx.currentTime,state:audio.ctx.state,rail:audio.railState}
  })
  stages.push({name,...info})
  console.log(name,info.travel,info.steps,info.p,info.rail.center)
  return page.screenshot({path:dest+'/'+name+'.png'})
}
async function pixels(buf){
  const c=createCanvas(1280,720).getContext('2d')
  c.drawImage(await loadImage(buf),0,0)
  return c.getImageData(0,0,1280,720).data
}
try{
  await page.click('#start')
  await go('ArrowRight',()=>walkTest.p.yaw<=.016)
  await go('w',()=>walkTest.p.z<=-13.5)
  await go('ArrowUp',()=>walkTest.p.pitch>=.271)
  await go('w',()=>walkTest.p.z<=-21.41)
  await capture('arrival')
  await go('w',()=>walkTest.p.z<=-25.94)
  await go('ArrowRight',()=>walkTest.p.yaw<=-.398)
  await go('ArrowUp',()=>walkTest.p.pitch>=.336)
  await page.waitForTimeout(465)
  await capture('crossing')
  await page.waitForFunction(()=>walkTest.audio.railState.center< -34,null,{timeout:26000})
  await capture('leaving')
  await page.waitForFunction(()=>walkTest.audio.railState.center< -53,null,{timeout:8200})
  const a=await pixels(await capture('openA'))
  await page.waitForTimeout(5034)
  const b=await pixels(await capture('openB'))
  const delta=(x,y,w,h)=>{
    let count=0,sum=0
    for(let i=x;i<x+w;i++)for(let j=y;j<y+h;j++){
      let k=(1280*j+i)*4
      const d=Math.max(Math.abs(a[k]-b[k]),Math.abs(a[k+1]-b[k+1]),Math.abs(a[k+2]-b[k+2]))
      sum+=d;if(d>12)count++
    }
    return {x,y,w,h,above12:count,total:w*h,meanAbs:sum/(w*h)}
  }
  const patch={cloud:delta(263,37,133,119),windows:delta(523,216,165,91)}
  console.log({patch})
  await go('ArrowRight',()=>walkTest.p.yaw<=-3.13)
  await go('ArrowDown',()=>walkTest.p.pitch<.104)
  await capture('back')
  await writeFile(dest+'/proof.json',JSON.stringify({stages,patch,errors},null,2))
  assert.deepEqual(errors,[])
  assert(stages[0].steps>=37&&stages[1].travel>41&&stages[1].rail.power>0)
  assert(stages[3].travel===stages[4].travel&&Math.abs(stages[3].p.y-stages[4].p.y)<.0001)
  assert(stages.every(s=>s.state==='running'))
  assert(patch.cloud.above12>300&&patch.windows.above12>45)
}finally{await close()}
const phone=await openGame(true)
try{
  await phone.page.locator('#start').tap()
  await phone.page.evaluate(()=>Object.assign(walkTest.p,{x:-.35,z:-21.42,yaw:0,pitch:.264}))
  await phone.page.waitForTimeout(735)
  await phone.page.screenshot({path:dest+'/portrait.png'})
  assert.deepEqual(phone.errors,[])
}finally{await phone.close()}
