import {openGame} from './browser.mjs'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
const {page,errors,close}=await openGame()
const folder='survey/rail004'
await mkdir(folder,{recursive:true})
try{
  await page.click('#start')
  // A fixed view on public paving. Use the keyboard route in northern-route.mjs for the path test.
  await page.evaluate(()=>{
    Object.assign(walkTest.p,{x:-2.68,z:-25.48,yaw:-.217,pitch:.301})
    const m=walkTest.audio,c=m.ctx,dest=c.createMediaStreamDestination()
    m.master.connect(dest)
    const chunks=[],r=new MediaRecorder(dest.stream,{mimeType:'audio/webm;codecs=opus',audioBitsPerSecond:144000})
    r.ondataavailable=e=>chunks.push(e.data)
    window.clip=new Promise(resolve=>r.onstop=async()=>{
      const b=new Uint8Array(await new Blob(chunks).arrayBuffer())
      let str=''
      for(let i=0;i<b.length;i+=8192)str+=String.fromCharCode(...b.subarray(i,i+8192))
      resolve(btoa(str))
    })
    const split=c.createChannelSplitter(2)
    for(const node of m.waterfront.nodes)node.pan.connect(split)
    window.levels=[0,1].map(i=>{
      const a=c.createAnalyser()
      a.fftSize=4096;split.connect(a,i);return a
    })
    window.takes=[]
    window.recorder=r
  })
  await page.waitForFunction(()=>walkTest.audio.railState?.pass===1&&walkTest.audio.railState.center<72,null,{timeout:35000})
  await page.evaluate(()=>{
    recorder.start()
    window.sampling=setInterval(()=>{
      const a=walkTest.audio
      const rms=levels.map(m=>{const v=new Float32Array(m.fftSize);m.getFloatTimeDomainData(v);return Math.sqrt(v.reduce((s,x)=>s+x*x,0)/v.length)})
      takes.push({t:a.ctx.currentTime,...a.railState,rms})
    },85)
  })
  await page.screenshot({path:folder+'/approach.png'})
  await page.waitForFunction(()=>walkTest.audio.railState.center<30)
  await page.screenshot({path:folder+'/lead.png'})
  await page.waitForFunction(()=>walkTest.audio.railState.center<2)
  await page.screenshot({path:folder+'/crossing.png'})
  await page.waitForFunction(()=>walkTest.audio.railState.center< -67)
  await page.screenshot({path:folder+'/departed.png'})
  const rows=await page.evaluate(()=>{recorder.stop();clearInterval(sampling);return takes})
  await writeFile(folder+'/levels.json',JSON.stringify(rows,null,2))
  await writeFile('sound/rail004.webm',Buffer.from(await page.evaluate(()=>clip),'base64'))
  execFileSync('ffmpeg',['-v','error','-y','-i','sound/rail004.webm','-ar','44100','-b:a','128k','sound/rail004.mp3'])
  function average(pred){
    const s=rows.filter(pred)
    assert(s.length>4)
    return [0,1].map(i=>s.reduce((sum,x)=>sum+x.rms[i],0)/s.length)
  }
  const measure={arrive:average(a=>a.center<50&&a.center>24),center:average(a=>Math.abs(a.center)<10),depart:average(a=>a.center< -24&&a.center> -50),away:average(a=>Math.abs(a.center)>64),n:rows.length}
  console.log(measure)
  assert(measure.arrive[1]>measure.arrive[0])
  assert(measure.depart[0]>measure.depart[1])
  assert(measure.center.every(x=>x>.001))
  assert(measure.away.every(x=>x<.001))
  assert.deepEqual(errors,[])
  await writeFile(folder+'/summary.json',JSON.stringify(measure,null,2))
}finally{await close()}
