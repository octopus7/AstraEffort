// Same key-driven path for the two public builds. Fix the synthesis seed after loading.
import {openGame} from './browser.mjs'
import {writeFile,mkdir} from 'node:fs/promises'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const name=process.argv[2]||'mix008'
const folder='survey/'+name
await mkdir(folder,{recursive:true})
const {page,errors,close}=await openGame()
const stages=[]
async function capture(name){
  const s=await page.evaluate(()=>{const {p,travel,audio}=walkTest;return {p,travel,time:audio.ctx.currentTime,steps:audio.count}})
  await page.screenshot({path:folder+'/'+name+'.png'})
  stages.push({...s,name})
}
async function go(k,cond){
  await page.keyboard.down(k)
  await page.waitForFunction(cond,null,{timeout:17000})
  await page.keyboard.up(k)
}
try{
  await page.evaluate(()=>{
    let state=667121
    Math.random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296)
  })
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
    observe('rain',a.rain)
    observe('foot',a.left,a.right)
    observe('out',a.master)
    for(let z of a.zones.filter(q=>q.type==='bronze'||q.type==='bamboo'))observe(z.type,z.pan)
    let rows=window.meterData=[]
    let v=new Float32Array(2048)
    window.pickLevel=setInterval(()=>{
      let sample={t:c.currentTime,x:walkTest.p.x,z:walkTest.p.z,travel:walkTest.travel,step:a.count,surface:a.surface,muted:a.muted}
      for(let [k,m] of Object.entries(meters)){
        m.getFloatTimeDomainData(v)
        let ss=0,peak=0
        for(let u of v){ss+=u*u;peak=Math.max(peak,Math.abs(u))}
        sample[k]=Math.sqrt(ss/v.length)
        if(k==='out')sample.peak=peak
      }
      rows.push(sample)
    },32)
    rec.start()
  })
  await go('ArrowLeft',()=>walkTest.p.yaw>=3.128)
  await capture('approach')
  await go('w',()=>walkTest.p.z>=25.107)
  await capture('bell')
  await page.waitForTimeout(3010)
  await go('d',()=>walkTest.p.x<=-18.05)
  await capture('bamboo')
  await page.waitForTimeout(4900)
  await page.keyboard.press('m')
  await page.waitForTimeout(695)
  await page.keyboard.press('m')
  await page.waitForTimeout(597)
  const rows=await page.evaluate(()=>{clearInterval(pickLevel);recordMix.stop();return meterData})
  const summary={stages,errors,measures:{}}
  for(let [name,filter] of [['street',s=>s.z<19&&s.t>.72],['gate',s=>s.z>=19&&s.x>-4],['garden',s=>s.x<=-4&&s.x>=-14],['bamboo',s=>s.x< -14&&!s.muted]]){
    const r=rows.filter(filter),d=summary.measures[name]={n:r.length}
    for(let key of ['rain','foot','bronze','bamboo','out','peak']){
      const vals=r.map(s=>s[key]).sort((l,r)=>l-r)
      d[key]={max:vals.at(-1),rms:Math.sqrt(vals.reduce((sum,v)=>sum+v*v,0)/r.length),p95:vals[Math.floor(.95*vals.length)]}
      if(d[key].max&&['bronze','bamboo'].includes(key))d[key].at=r.find(s=>s[key]===vals.at(-1)).t
    }
  }
  summary.mute=rows.filter(s=>s.muted).at(-1).out
  summary.unmute=rows.at(-1).out
  console.log(name,stages,summary.mute,summary.unmute)
  for(let [k,v] of Object.entries(summary.measures))console.log(k,'rain',v.rain.rms,'foot95',v.foot.p95,'bell',v.bronze.max,'bamboo',v.bamboo.max,'peak',v.peak.max)
  await writeFile(folder+'/summary.json',JSON.stringify(summary,null,2))
  await writeFile(folder+'/meters.json',JSON.stringify(rows))
  await writeFile('sound/'+name+'.webm',Buffer.from(await page.evaluate(()=>recorded),'base64'))
  execFileSync('ffmpeg',['-v','error','-y','-i','sound/'+name+'.webm','-b:a','160k','sound/'+name+'.mp3'])
  assert(summary.mute<.00001&&summary.unmute>.0001)
  assert.equal(rows.at(-1).step,stages.at(-1).steps)
  assert(stages.at(-1).travel>26.12&&stages[1].p.z>25)
  assert.deepEqual(errors,[])
}finally{await close()}
