import {openGame} from './browser.mjs'
import {writeFile,mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const folder='survey/'+process.argv[2]
await mkdir(folder)
const {page,errors,close}=await openGame(true,{setup:page=>page.addInitScript(()=>{
  localStorage.setItem('astra:neon-walk:1:spot',JSON.stringify([-28.88,-14.411,Math.PI/2,.048,false]))
})})
const data=[]
try{
  await page.locator('#start').tap()
  await page.evaluate(()=>{
    const a=walkTest.audio,c=a.ctx
    window.k=a.zones.find(z=>z.type==='kettle'&&z.z<0)
    window.v=c.createAnalyser()
    a.master.connect(v)
  })
  for(const [id,age] of [['tea',1.391],['mute',2.181],['end',4.709]]){
    await page.waitForFunction(t=>k.serial&&walkTest.audio.ctx.currentTime-k.struck>t,age,{timeout:6800})
    if(id!=='tea')await page.locator('#sound').tap()
    await page.waitForTimeout(372)
    data.push(await page.evaluate(()=>{
      const {audio,p}=walkTest,buf=new Float32Array(v.fftSize)
      v.getFloatTimeDomainData(buf)
      return {p,serial:k.serial,age:audio.ctx.currentTime-k.struck,muted:audio.muted,rms:Math.sqrt(buf.reduce((a,b)=>a+b*b,0)/buf.length)}
    }))
    await page.screenshot({path:folder+'/'+id+'.png'})
  }
  console.log(data)
  assert(data[0].rms>.0001&&data[1].rms<1e-5&&data[2].rms>.0001)
  assert.deepEqual(errors,[])
}finally{
  await writeFile(folder+'/checks.json',JSON.stringify({data,errors},null,2))
  await close()
}
