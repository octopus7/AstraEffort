// Record an uninterrupted walk to the machine, including extraction, steaming and retreat.
import {openGame} from './browser.mjs'
import {writeFile,mkdir} from 'node:fs/promises'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const name=process.argv[2]||'coffee016'
const folder='survey/'+name
await mkdir(folder)
const {page,errors,close}=await openGame(false,{preview:process.argv.includes('--preview')})
const stages=[]
async function capture(name){
  const s=await page.evaluate(()=>{
    const {audio,p,travel}=walkTest,t=audio.ctx.currentTime
    const {level,pan,serial,struck}=machine
    return {p,travel,t,steps:audio.count,age:t-struck,pan:pan.pan.value,serial,level}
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
  await page.evaluate(()=>{
    const a=walkTest.audio,c=a.ctx,mix=c.createMediaStreamDestination()
    a.master.connect(mix)
    let chunks=[]
    const rec=window.recordMix=new MediaRecorder(mix.stream,{mimeType:'audio/webm;codecs=opus',audioBitsPerSecond:160000})
    rec.ondataavailable=e=>chunks.push(e.data)
    window.recorded=new Promise(resolve=>rec.onstop=async()=>{
      let v=new Uint8Array(await new Blob(chunks).arrayBuffer()),bin=''
      for(let i=0;i<v.length;i+=8192)bin+=String.fromCharCode(...v.subarray(i,i+8192))
      resolve(btoa(bin))
    })
    const meters={}
    const observe=(name,...nodes)=>{
      let m=meters[name]=c.createAnalyser()
      m.fftSize=2048
      for(let n of nodes)n.connect(m)
    }
    const bar=window.machine=a.zones.find(z=>z.type==='espresso')
    observe('brew',bar.pan)
    observe('rain',a.rain)
    observe('out',a.master)
    let rows=window.meterData=[]
    let v=new Float32Array(2048)
    window.pickLevel=setInterval(()=>{
      let sample={gain:bar.level,serial:bar.serial,t:c.currentTime,age:c.currentTime-bar.struck,pan:bar.pan.pan.value,x:walkTest.p.x,z:walkTest.p.z}
      for(let [k,m] of Object.entries(meters)){
        m.getFloatTimeDomainData(v)
        let ss=0,peak=0
        for(let u of v){ss+=u*u;peak=Math.max(peak,Math.abs(u))}
        sample[k]=Math.sqrt(ss/v.length)
        if(k==='out')sample.peak=peak
      }
      rows.push(sample)
    },15)
    rec.start()
  })
  await go('w',()=>walkTest.p.z<8.251)
  await go('a',()=>walkTest.p.x<-2.211)
  await go('ArrowLeft',()=>walkTest.p.yaw>=1.544)
  await go('ArrowDown',()=>walkTest.p.pitch<-.22)
  await page.waitForTimeout(411)
  await capture('pour')
  await go('ArrowRight',()=>walkTest.p.yaw<=1.003)
  await page.waitForTimeout(281)
  await capture('crema')
  await go('ArrowLeft',()=>walkTest.p.yaw>=2.584)
  await page.waitForTimeout(208)
  await go('ArrowRight',()=>walkTest.p.yaw<=1.622)
  const until=age=>page.waitForFunction(age=>machine.serial&&walkTest.audio.ctx.currentTime-machine.struck>=age,age,{timeout:10000})
  await until(6.041)
  await capture('steam')
  await go('ArrowRight',()=>walkTest.p.yaw<=1.072)
  await capture('sweets')
  await go('ArrowLeft',()=>walkTest.p.yaw>=1.582)
  await until(8.265)
  await capture('idle')
  await go('s',()=>walkTest.p.x>=1.98)
  await page.waitForTimeout(678)
  await capture('across')
  const rows=await page.evaluate(()=>{clearInterval(pickLevel);recordMix.stop();return meterData})
  const peak=(start,end,channel='brew')=>Math.max(...rows.filter(v=>v.serial===1&&v.age>start&&v.age<end).map(v=>v[channel]))
  const active=rows.filter(a=>a.gain>.4&&a.serial)
  const data={stages,errors,pump:peak(.72,4.98),steam:peak(5.4,7.5),cup:peak(7.605,8.24),rain:peak(.72,7.5,'rain'),
    out:peak(0,9,'out'),level:rows.at(-1).gain,silent:rows.at(-1).brew,count:rows.at(-1).serial,
    pan:[Math.min(...active.map(e=>e.pan)),Math.max(...active.map(e=>e.pan))]}
  console.log(JSON.stringify(data))
  await writeFile(folder+'/summary.json',JSON.stringify(data,null,2))
  await writeFile(folder+'/meters.json',JSON.stringify(rows))
  await writeFile('sound/'+name+'.webm',Buffer.from(await page.evaluate(()=>recorded),'base64'))
  execFileSync('ffmpeg',['-v','error','-i','sound/'+name+'.webm','-b:a','160k','sound/'+name+'.mp3'])
  assert.deepEqual(errors,[])
  assert.equal(data.count,1)
  assert(stages[0].age>.75&&stages[1].age<5.19&&stages[2].age>5.42&&stages[2].age<7.74)
  assert(stages[0].steps>=8&&stages[0].steps===stages[4].steps)
  assert(data.pump>.001&&data.steam>.001&&data.cup>.001)
  assert(data.silent<.00001&&data.level===0)
  assert(data.pan[0]<-.18&&data.pan[1]>.09)
}finally{await close()}
