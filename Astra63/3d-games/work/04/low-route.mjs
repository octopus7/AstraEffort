// Follow the tabby from the opening lane. Use keyboard input and tap the spatial source and master mix.
import {openGame} from './browser.mjs'
import {writeFile,mkdir} from 'node:fs/promises'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const name=process.argv[2]||'low014'
const folder='survey/'+name
await mkdir(folder)
const {page,errors,close}=await openGame()
const stages=[]
async function capture(name){
  const s=await page.evaluate(()=>{const {p,travel,audio}=walkTest;const {x,z,walk,level,pan,serial,calm}=audio.zones.find(a=>a.type==='tabby');return {p,travel,low:walkTest.crouched,calm,time:audio.ctx.currentTime,steps:audio.count,cat:{x,z,walk,level,pan:pan.pan.value,serial}}})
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
      if(cat.purr&&!meters.purr)observe('purr',cat.purr)
      let sample={y:walkTest.p.y,low:walkTest.crouched,calm:cat.calm,rumble:!!cat.rumble,paws:walkTest.paws.map(p=>p.z),catX:cat.x,catZ:cat.z,walk:cat.walk,pan:cat.pan.pan.value,level:cat.level,serial:cat.serial,t:c.currentTime,x:walkTest.p.x,z:walkTest.p.z,travel:walkTest.travel,step:a.count,surface:a.surface,muted:a.muted}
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
  await go('w',()=>walkTest.travel>=2.336)
  await go('ArrowRight',()=>walkTest.p.yaw<-.57)
  await page.keyboard.press('c')
  await page.waitForFunction(()=>walkTest.p.y<.625)
  await go('ArrowDown',()=>walkTest.p.pitch<-.056)
  await capture('low')
  await go('w',()=>walkTest.travel>=3.15)
  await page.waitForTimeout(392)
  await capture('hello')
  await page.waitForTimeout(956)
  await capture('near')
  await go('w',()=>walkTest.travel>=3.45)
  await page.waitForTimeout(458)
  await capture('close')
  await page.waitForTimeout(1570)
  await page.keyboard.press('m')
  await page.waitForTimeout(658)
  await page.keyboard.press('m')
  await page.waitForTimeout(612)
  await page.keyboard.press('c')
  await go('s',()=>walkTest.p.z>=14.06)
  await capture('rise')
  await go('ArrowLeft',()=>walkTest.p.yaw>=.008)
  await go('ArrowDown',()=>walkTest.p.pitch<=-.377)
  await capture('cross')
  await page.waitForTimeout(965)
  await capture('turn')
  await go('ArrowUp',()=>walkTest.p.pitch>=.05)
  await go('w',()=>walkTest.p.z< -4)
  await capture('end')
  const rows=await page.evaluate(()=>{clearInterval(pickLevel);recordMix.stop();return meterData})
  const wave=rows.filter(a=>a.serial>0),m=rows.filter(a=>a.muted)
  const cat=rows.filter(a=>a.calm>.99&&!a.muted)
  const data={stages,errors,
    purrPeak:Math.max(...cat.map(a=>a.purr||0)),nearCatPeak:Math.max(...cat.map(a=>a.call)),
    muted:m.at(-1)?.out,live:rows.findLast(r=>!r.muted&&r.low)?.out,
    rings:new Set(rows.flatMap(r=>r.paws).filter(t=>t>=0)).size,
    pan:[Math.min(...wave.map(a=>a.pan)),Math.max(...wave.map(a=>a.pan))],
    calls:rows.at(-1).serial,dist:rows.at(-1).walk,final:rows.at(-1).call,rumble:rows.at(-1).rumble,
    time:rows.at(-1).t}
  console.log(JSON.stringify(data))
  await writeFile(folder+'/summary.json',JSON.stringify(data,null,2))
  await writeFile(folder+'/meters.json',JSON.stringify(rows))
  await writeFile('sound/'+name+'.webm',Buffer.from(await page.evaluate(()=>recorded),'base64'))
  execFileSync('ffmpeg',['-v','error','-i','sound/'+name+'.webm','-b:a','160k','sound/'+name+'.mp3'])
  assert.deepEqual(errors,[])
  assert.equal(data.calls,1)
  assert(data.purrPeak>.001&&data.nearCatPeak>.001&&!data.rumble&&data.final<1e-5)
  assert(data.muted<.00001&&data.live>.001&&data.rings>0)
  assert.equal(stages[1].cat.walk,stages[2].cat.walk)
  assert.equal(stages[1].steps,stages[2].steps)
  assert(Math.abs(stages[1].p.y-.624)<.01&&stages[1].low&&!stages[4].low&&Math.abs(stages[4].p.y-1.61)<.03)
  assert(stages.at(-1).travel>19)
}finally{await close()}

