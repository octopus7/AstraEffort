import {openGame} from './browser.mjs'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const folder='survey/'+(process.argv[2]||'strikes008')
await mkdir(folder,{recursive:true})
const {page,errors,close}=await openGame()
const summary=[]
try{
  await page.click('#start')
  await page.waitForTimeout(427)
  for(let [name,x,z,yaw,pitch] of [['coffee',-1.865,11.464,1.189,.354],['temple',-.052,24.971,3.12,.311],['blossom',17.536,23.768,3.221,.598]]){
    await page.evaluate(([name,x,z,yaw,pitch])=>{
      const a=walkTest.audio
      const zone=a.zones.find(v=>name==='temple'?v.type==='bronze':v.type==='chimes'&&(name==='coffee'?v.z>10&&v.z<12:v.z>21))
      const meter=a.ctx.createAnalyser()
      zone.pan.connect(meter)
      window.zone=zone
      window.level=[]
      window.sampler=setInterval(()=>{
        const v=new Float32Array(meter.fftSize)
        meter.getFloatTimeDomainData(v)
        level.push({age:a.ctx.currentTime-zone.struck,rms:Math.sqrt(v.reduce((x,y)=>x+y*y,0)/v.length)})
      },9)
      Object.assign(walkTest.p,{x,z,yaw,pitch})
    },[name,x,z,yaw,pitch])
    await page.waitForFunction(()=>zone.serial>0,null,{timeout:2300})
    const shots=[]
    for(const [id,target] of [['hit',.097],['follow',.557],['settle',1.616]]){
      await page.waitForFunction(off=>walkTest.audio.ctx.currentTime-zone.struck>=off,target,{timeout:2350})
      const age=await page.evaluate(()=>walkTest.audio.ctx.currentTime-zone.struck)
      await page.screenshot({path:folder+'/'+name+'-'+id+'.png'})
      shots.push({id,age})
    }
    const report=await page.evaluate(()=>{
      clearInterval(sampler)
      const peak=Math.max(...level.map(e=>e.rms)),first=level.find(e=>e.rms>.0003)
      return {count:zone.serial,rms:peak,signalSec:first?.age,samples:level.length}
    })
    assert(report.rms>.001&&report.signalSec>=-.015&&report.signalSec<.18)
    summary.push({name,...report,shots})
    console.log(name,report)
  }
  assert.deepEqual(errors,[])
  await writeFile(folder+'/timing.json',JSON.stringify({summary,errors},null,2))
}finally{await close()}
