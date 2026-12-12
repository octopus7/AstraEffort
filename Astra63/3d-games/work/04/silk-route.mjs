// Walk along both edges of the lane and listen for each wave of fabric above the street.
import {openGame} from './browser.mjs'
import {writeFile,mkdir} from 'node:fs/promises'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const name=process.argv[2]||'silk033',save=process.argv.includes('--save')
const folder='survey/'+name
const {page,errors,close}=await openGame(false,{preview:process.argv.includes('--preview'),
  setup:p=>p.addInitScript(()=>localStorage.setItem('astra:neon-walk:1:spot',JSON.stringify([-1.302,16.824,0,.085,false])))})

const stages=[]
async function checkpoint(note){
  const s=await page.evaluate(()=>{
    const {audio,p,travel}=walkTest
    return {p,travel,playerSteps:audio.count,t:audio.ctx.currentTime,ctx:audio.ctx.state,
      sources:audio.zones.filter(a=>a.type==='silk').map(a=>({x:a.x,z:a.z,pan:a.pan.pan.value,
      gain:a.node.gain.value,serial:a.serial,active:!!a.loops}))}
  })
  stages.push({note,...s})
}
async function walk(key,condition){
  await page.keyboard.down(key)
  await page.waitForFunction(condition,null,{timeout:11000})
  await page.keyboard.up(key)
}
const gust=()=>page.evaluate(async()=>{const cloth=walkTest.audio.zones.find(a=>a.type==='silk'&&a.id===0)
  const n=cloth.serial
  await new Promise((ok,fail)=>{
    const watch=setInterval(()=>{if(cloth.serial>n){clearInterval(watch);clearTimeout(timer);ok()}},20)
    const timer=setTimeout(()=>{clearInterval(watch);fail(new Error('No cloth gust'))},7500)
  })
})
try{
  assert.equal(await page.locator('#start').textContent(),'Resume walk')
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
    const silk=a.zones.filter(z=>z.type==='silk'),split=c.createChannelSplitter(2)
    for(let s of silk)s.pan.connect(split)
    for(let i=0;i<2;i++){
      const m=meters[i?'right':'left']=c.createAnalyser()
      m.fftSize=2048
      split.connect(m,i)
    }
    observe('silk',...silk.map(s=>s.pan))
    observe('rain',a.rain)
    observe('out',a.master)
    const rows=window.meterData=[]
    const v=new Float32Array(2048)
    window.pickLevel=setInterval(()=>{
      const sample={t:c.currentTime,x:walkTest.p.x,z:walkTest.p.z,gust:silk.map(v=>v.serial),pan:silk.map(v=>v.pan.pan.value)}
      for(let [k,m] of Object.entries(meters)){
        m.getFloatTimeDomainData(v)
        let ss=0,peak=0
        for(let u of v){ss+=u*u;peak=Math.max(peak,Math.abs(u))}
        sample[k]=Math.sqrt(ss/v.length)
        if(k==='out')sample.peak=peak
      }
      rows.push(sample)
    },16)
    rec.start()
  })
  await checkpoint('start')
  await walk('w',()=>walkTest.p.z<7.484)
  await page.waitForTimeout(301)
  await checkpoint('west')
  await gust()
  await page.waitForTimeout(1255)
  await walk('d',()=>walkTest.p.x>1.514)
  await page.waitForTimeout(318)
  await checkpoint('east')
  await gust()
  await page.waitForTimeout(1255)
  await walk('w',()=>walkTest.p.z< -4.81)
  await page.waitForTimeout(675)
  await checkpoint('far')
  const rows=await page.evaluate(()=>{clearInterval(pickLevel);recordMix.stop();return meterData})
  const rms=(b,k)=>Math.sqrt(b.reduce((a,r)=>a+r[k]**2,0)/b.length)
  const interval=b=>({n:b.length,silk:rms(b,'silk'),left:rms(b,'left'),right:rms(b,'right'),rain:rms(b,'rain'),out:rms(b,'out')})
  const max=k=>Math.max(...rows.map(r=>r[k]))
  const events=[]
  for(let i=1;i<rows.length;i++)rows[i].gust.forEach((n,j)=>{
    if(n!==rows[i-1].gust[j])events.push({source:j,n,t:rows[i].t,x:rows[i].x,z:rows[i].z,pan:rows[i].pan[j]})
  })
  const data={stages,errors,events,west:interval(rows.filter(r=>r.x< -1.266&&Math.abs(r.z-7.45)<.153)),
    east:interval(rows.filter(r=>r.x>1.49&&Math.abs(r.z-7.45)<.153)),far:interval(rows.filter(r=>r.z< -3.75)),
    peak:max('peak'),clothPeakRms:max('silk'),duration:rows.at(-1).t-rows[0].t}
  console.log(JSON.stringify(data))
  assert.deepEqual(errors,[])
  assert(data.peak<.92&&data.clothPeakRms>.001)
  assert(data.west.right>data.west.left*1.17&&data.east.left>data.east.right*1.17)
  assert(events.length>=4&&data.far.n>15&&data.far.silk<.00002&&stages.at(-1).sources.every(a=>!a.active))
  assert(stages.at(-1).travel>24&&stages.at(-1).playerSteps>=24)
  if(save){
    await mkdir(folder)
    const put=(file,content)=>writeFile(folder+'/'+file,content,{flag:'wx'})
    await put('summary.json',JSON.stringify(data,null,2))
    const webm=Buffer.from(await page.evaluate(()=>recorded),'base64')
    execFileSync('ffmpeg',['-n','-v','error','-i','pipe:0','-b:a','160k','sound/'+name+'.mp3'],{input:webm})
  }
}finally{await close()}


