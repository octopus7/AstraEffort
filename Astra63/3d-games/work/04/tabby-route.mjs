// Follow the tabby from the opening lane. Use keyboard input and tap the spatial source and master mix.
import {openGame} from './browser.mjs'
import {writeFile,mkdir} from 'node:fs/promises'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const name=process.argv[2]||'tabby013'
const folder='survey/'+name
await mkdir(folder)
const {page,errors,close}=await openGame()
const stages=[]
async function capture(name){
  const s=await page.evaluate(()=>{const {p,travel,audio}=walkTest;const {x,z,walk,level,pan,serial}=audio.zones.find(a=>a.type==='tabby');return {p,travel,time:audio.ctx.currentTime,steps:audio.count,cat:{x,z,walk,level,pan:pan.pan.value,serial}}})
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
    const cat=a.zones.find(z=>z.type==='tabby')
    observe('call',cat.pan)
    observe('out',a.master)
    let rows=window.meterData=[]
    let v=new Float32Array(2048)
    window.pickLevel=setInterval(()=>{
      let sample={catX:cat.x,catZ:cat.z,walk:cat.walk,pan:cat.pan.pan.value,level:cat.level,serial:cat.serial,t:c.currentTime,x:walkTest.p.x,z:walkTest.p.z,travel:walkTest.travel,step:a.count,surface:a.surface,muted:a.muted}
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
  await go('ArrowDown',()=>walkTest.p.pitch<-.363)
  await go('w',()=>walkTest.travel>=2.336)
  await go('ArrowRight',()=>walkTest.p.yaw<-.536)
  await capture('hello')
  await page.waitForTimeout(1010)
  await capture('pose')
  await go('ArrowLeft',()=>walkTest.p.yaw>=-.122)
  await capture('step')
  await go('ArrowLeft',()=>walkTest.p.yaw>=.521)
  await page.waitForTimeout(622)
  await capture('cross')
  await page.waitForTimeout(1004)
  await capture('sill')
  await go('ArrowRight',()=>walkTest.p.yaw<=.235)
  await go('w',()=>walkTest.p.z<12.63)
  await capture('pause')
  await page.waitForTimeout(865)
  await capture('tail')
  await go('ArrowRight',()=>walkTest.p.yaw<=.021)
  await go('ArrowUp',()=>walkTest.p.pitch>.035)
  await go('w',()=>walkTest.p.z< -4)
  await capture('end')
  const rows=await page.evaluate(()=>{clearInterval(pickLevel);recordMix.stop();return meterData})
  const peak=xs=>Math.max(...xs.map(r=>r.call))
  const wave=rows.filter(a=>a.serial>0),event=wave[0].t
  const data={stages,errors,voice:peak(wave.filter(a=>a.t<event+.7)),bell:peak(wave.filter(a=>a.t>event+1)),pan:[Math.min(...wave.map(a=>a.pan)),Math.max(...wave.map(a=>a.pan))],count:rows.at(-1).serial,dist:rows.at(-1).walk,final:rows.at(-1).call}
  console.log(data)
  await writeFile(folder+'/summary.json',JSON.stringify(data,null,2))
  await writeFile(folder+'/meters.json',JSON.stringify(rows))
  await writeFile('sound/'+name+'.webm',Buffer.from(await page.evaluate(()=>recorded),'base64'))
  execFileSync('ffmpeg',['-v','error','-i','sound/'+name+'.webm','-b:a','160k','sound/'+name+'.mp3'])
  assert.deepEqual(errors,[])
  assert.equal(data.count,1)
  assert(data.voice>.001&&data.bell>.00005&&data.final<1e-5)
  assert(data.pan[0]<-.14&&data.pan[1]>.14)
  assert(stages[4].cat.walk>2&&stages[4].steps===stages[0].steps)
  assert(stages.at(-1).travel>19)
}finally{await close()}

