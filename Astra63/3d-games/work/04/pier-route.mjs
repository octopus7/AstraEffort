// Walk from spawn to the observation rail and the two outside approaches by keyboard.
import assert from 'node:assert/strict'
import {openGame} from './browser.mjs'
import {mkdir,writeFile} from 'node:fs/promises'
import {execFileSync} from 'node:child_process'
const id=process.argv[2]||'dock009'
const out='survey/'+id
await mkdir(out,{recursive:true})
const {page:p,close,errors}=await openGame()
const stages=[]
async function stage(name){
  const data=await p.evaluate(()=>{
    const {p,travel,audio,rest}=walkTest
    return {time:audio.ctx.currentTime,p,travel,steps:audio.count,seated:!!rest.seated}
  })
  await p.screenshot({path:out+'/'+name+'.png'})
  console.log(name,data.p.x.toFixed(2),data.p.z.toFixed(2),data.travel.toFixed(2),data.steps)
  stages.push({name,...data})
}
async function go(key,cond,ms=16000){
  await p.keyboard.down(key)
  await p.waitForFunction(cond,null,{timeout:ms})
  await p.keyboard.up(key)
}
try{
  await p.click('#start')
  await p.evaluate(()=>{
    const {audio}=walkTest,c=audio.ctx
    const meters={}
    for(let zone of audio.zones.filter(a=>a.type==='surf'||a.type==='wheel')){
      const meter=c.createAnalyser()
      meter.fftSize=2048
      zone.pan.connect(meter)
      meters[zone.type+Math.sign(zone.z)]=meter
    }
    const dest=c.createMediaStreamDestination()
    audio.master.connect(dest)
    const chunks=[],rec=window.capture=new MediaRecorder(dest.stream,{mimeType:'audio/webm;codecs=opus',audioBitsPerSecond:152000})
    rec.ondataavailable=e=>chunks.push(e.data)
    window.done=new Promise(resolve=>rec.onstop=async()=>{
      const bytes=new Uint8Array(await new Blob(chunks).arrayBuffer())
      let s=''
      for(let i=0;i<bytes.length;i+=8192)s+=String.fromCharCode(...bytes.subarray(i,i+8192))
      resolve(btoa(s))
    })
    window.samples=[]
    window.timer=setInterval(()=>{
      const {p,travel,walls}=walkTest,metersRms={}
      for(const [name,m] of Object.entries(meters)){
        const v=new Float32Array(m.fftSize)
        m.getFloatTimeDomainData(v)
        metersRms[name]=Math.sqrt(v.reduce((x,k)=>x+k*k,0)/v.length)
      }
      const clear=Math.min(...walls.map(([l,t,r,b])=>Math.hypot(Math.max(l-p.x,p.x-r,0),Math.max(t-p.z,p.z-b,0))))
      samples.push({sitting:!!(walkTest.rest.motion||walkTest.rest.seated),at:c.currentTime,x:p.x,z:p.z,clear,travel,steps:audio.count,surface:audio.surface,metersRms})
    },82)
    rec.start()
  })
  await go('ArrowRight',()=>walkTest.p.yaw<.019)
  await go('w',()=>walkTest.p.z<=-3.965)
  await go('ArrowRight',()=>walkTest.p.yaw< -1.559)
  await go('ArrowUp',()=>walkTest.p.pitch>.277)
  await go('w',()=>walkTest.p.x>=13.274)
  await stage('approach')
  await go('w',()=>walkTest.p.x>=26.819)
  await stage('wheel')
  await p.waitForTimeout(2673)
  await stage('turn')
  await go('w',()=>walkTest.p.x>=31.27)
  await stage('rail')
  await go('s',()=>walkTest.p.x<29.15)
  await go('a',()=>walkTest.p.z<=-14.476)
  await go('s',()=>walkTest.p.x<=28.126)
  await p.locator('#sit').waitFor({state:'visible',timeout:1100})
  await p.keyboard.press('e')
  await p.waitForFunction(()=>walkTest.rest.ready&&walkTest.rest.seated&&!walkTest.rest.motion,null,{timeout:2600})
  await p.locator('#sit').waitFor({state:'hidden'})
  await stage('seated')
  await p.keyboard.press('e')
  await p.waitForFunction(()=>!walkTest.rest.seated&&!walkTest.rest.motion)
  await stage('stood')
  await go('ArrowLeft',()=>walkTest.p.yaw>=-1.584)
  await go('w',()=>walkTest.p.x>=29.298)
  await go('a',()=>walkTest.p.z<=-26.535)
  await go('s',()=>walkTest.p.x<20.9)
  await stage('north')
  await go('d',()=>walkTest.p.z>=16.917,33000)
  await go('w',()=>walkTest.p.x>=29.145)
  await stage('south')
  await go('a',()=>walkTest.p.z<=9.52)
  await stage('surf')
  const rows=await p.evaluate(()=>{clearInterval(timer);capture.stop();return samples})
  const peak={}
  for(const k in rows[0].metersRms)peak[k]=Math.max(...rows.map(v=>v.metersRms[k]))
  const closest=Math.min(...rows.filter(v=>!v.sitting).map(v=>v.clear))
  const stats={stages,peak,closest,samples:rows.length,errors}
  console.log(peak,closest,rows.length)
  await writeFile(out+'/walk.json',JSON.stringify(stats,null,2))
  await writeFile(out+'/meters.json',JSON.stringify(rows))
  await writeFile('sound/'+id+'.webm',Buffer.from(await p.evaluate(()=>done),'base64'))
  execFileSync('ffmpeg',['-v','error','-y','-i','sound/'+id+'.webm','-b:a','128k','sound/'+id+'.mp3'])
  assert(closest>=.25999)
  assert(Object.values(peak).every(v=>v>.0001))
  assert(stages.at(-1).travel>110)
  assert(stages[4].steps===stages[5].steps)
  assert(rows.filter(v=>v.surface==='wood').length>100)
  assert(stages[3].p.x===31.28)
  assert.deepEqual(errors,[])
} catch(e) {await stage('failed');throw e} finally {await close()}


