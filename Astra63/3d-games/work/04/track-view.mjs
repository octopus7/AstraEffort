// Compare after walking over the same crossing. The final two shots fix only the camera.
import {openGame} from './browser.mjs'
import {writeFile,mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const folder='survey/'+process.argv[2]
await mkdir(folder)
const {page:p,errors,close}=await openGame(false,{preview:process.argv.includes('--preview')})
try{
  await p.click('#start')
  await p.evaluate(()=>{
    const a=walkTest.audio,f=a.step.bind(a)
    window.hits=[]
    a.step=(x,z,d,...rest)=>{
      f(x,z,d,...rest);hits.push({x,z,n:a.count,t:a.ctx.currentTime,s:a.surface,film:a.film,spray:a.spray})
    }
  })
  await p.keyboard.press('c')
  await p.keyboard.down('ArrowDown')
  await p.waitForFunction(()=>walkTest.p.pitch< -1.14)
  await p.keyboard.up('ArrowDown')
  const stages=[]
  async function shot(name){
    const data=await p.evaluate(()=>({p:walkTest.p,travel:walkTest.travel,hits:window.hits.slice(-1),t:walkTest.audio.ctx.currentTime}))
    stages.push({name,...data})
    await p.screenshot({path:folder+'/'+name+'.png'})
  }
  await p.keyboard.down('s')
  for(let step of [2,5,7,9]){
    await p.waitForFunction(n=>walkTest.audio.count>=n,step)
    if(step===2||step===5)await p.waitForTimeout(47)
    await shot('step'+step)
  }
  await p.waitForFunction(()=>walkTest.travel>5.74)
  await p.keyboard.up('s')
  await shot('looking')
  for(let [name,x,z,yaw,pitch] of [['low',-.027,21.515,.053,-.39],['heel',-.098,20.744,.053,-.83]]){
    await p.evaluate(async([x,z,yaw,pitch])=>{
      Object.assign(walkTest.p,{x,z,yaw,pitch})
      for(let i=0;i<3;i++)await new Promise(requestAnimationFrame)
    },[x,z,yaw,pitch])
    await shot(name)
  }
  const hits=await p.evaluate(()=>window.hits)
  await writeFile(folder+'/proof.json',JSON.stringify({stages,hits,errors},null,2))
  console.log(hits.map(h=>[h.n,h.s,h.film,h.spray]))
  assert.deepEqual(errors,[])
  assert.equal(hits.length,10)
}finally{await close()}
