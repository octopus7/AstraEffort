// Capture Chrome's final stereo mix after the user's gesture, without touching system audio.
import {openGame} from './browser.mjs'
import {mkdir,writeFile} from 'node:fs/promises'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const name=process.argv[2]||'review'
const root='sound/'+name
await mkdir('sound',{recursive:true})
const {page,errors,close}=await openGame()
try{
  await page.click('#start')
  await page.evaluate(()=>{
    const {audio}=walkTest
    const dest=audio.ctx.createMediaStreamDestination()
    audio.master.connect(dest)
    const chunks=[],clip=new MediaRecorder(dest.stream,{mimeType:'audio/webm;codecs=opus',audioBitsPerSecond:144000})
    clip.ondataavailable=e=>chunks.push(e.data)
    window.done=new Promise(resolve=>clip.onstop=async()=>{
      const ab=new Uint8Array(await new Blob(chunks).arrayBuffer())
      let base64=''
      for(let i=0;i<ab.length;i+=8192)base64+=String.fromCharCode(...ab.subarray(i,i+8192))
      resolve(btoa(base64))
    })
    window.rec=clip
    const split=audio.ctx.createChannelSplitter(2)
    audio.master.connect(split)
    window.peaks=[0,1].map(i=>{
      const meter=audio.ctx.createAnalyser()
      meter.fftSize=4096
      split.connect(meter,i)
      return meter
    })
    window.samples=[]
    window.mark=setInterval(()=>{
      const {p,travel}=walkTest
      const rms=peaks.map(m=>{const v=new Float32Array(m.fftSize);m.getFloatTimeDomainData(v);return Math.sqrt(v.reduce((s,x)=>s+x*x,0)/v.length)})
      const zones=audio.zones.filter(a=>a.level>.01).sort((a,b)=>b.level-a.level).slice(0,4).map(a=>[a.type,+a.level.toFixed(3),+a.pan.pan.value.toFixed(3)])
      samples.push({time:+audio.ctx.currentTime.toFixed(3),x:+p.x.toFixed(3),z:+p.z.toFixed(3),travel,steps:audio.count,rms,zones,surface:audio.surface})
    },100)
    clip.start()
  })
  const advance=async(key,until)=>{
    await page.keyboard.down(key)
    await page.waitForFunction(until,null,{timeout:12000})
    await page.keyboard.up(key)
  }
  await page.waitForTimeout(1670)
  await advance('w',()=>walkTest.p.z<=10.3)
  await page.waitForTimeout(1360)
  await advance('w',()=>walkTest.p.z<=-4.11)
  await advance('a',()=>walkTest.p.x<=-7.33)
  await page.waitForTimeout(2450)
  await page.keyboard.press('m')
  await page.waitForTimeout(810)
  const events=await page.evaluate(()=>{clearInterval(mark);rec.stop();return samples})
  const data=Buffer.from(await page.evaluate(()=>done),'base64')
  await writeFile(root+'.webm',data)
  await writeFile(root+'.json',JSON.stringify(events,null,2))
  execFileSync('ffmpeg',['-v','error','-y','-i',root+'.webm','-ar','44100','-b:a','128k',root+'.mp3'])
  assert.deepEqual(errors,[])
  console.log('seconds',events.at(-1).time,'steps',events.at(-1).steps,'walk',events.at(-1).travel)
  console.log('max channel RMS',[0,1].map(i=>Math.max(...events.map(t=>t.rms[i]))),'mute',events.at(-1).rms)
  console.log('audible locations', [...new Set(events.flatMap(t=>t.zones.map(s=>s[0])))])
  assert(events.at(-1).rms.every(v=>v<.00001))
}finally{await close()}
