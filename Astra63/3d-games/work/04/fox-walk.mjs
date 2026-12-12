// Cross the centre on foot and record both the master signal and the moving stereo source.
import {openGame} from './browser.mjs'
import {writeFile,mkdir} from 'node:fs/promises'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const name=process.argv[2]||'crossing032',save=process.argv.includes('--save')
const folder='survey/'+name
const {page,errors,close}=await openGame(false,{preview:process.argv.includes('--preview'),
  setup:p=>p.addInitScript(()=>localStorage.setItem('astra:neon-walk:1:spot',JSON.stringify([.05,3.975,0,-.207,false])))})
const stages=[]
async function sample(note){
  const s=await page.evaluate(()=>{
    const {audio,p,travel}=walkTest
    const a=audio.zones.find(v=>v.type==='fox')
    return {p,travel,playerSteps:audio.count,t:audio.ctx.currentTime,x:a.x,z:a.z,pan:a.pan.pan.value,
      gain:a.node.gain.value,walk:a.walk,serial:a.serial,active:!!a.loops}
  })
  stages.push({note,...s})
}
const wait=x=>page.waitForFunction(x=>walkTest.audio.zones.find(v=>v.type==='fox').x>x,x,{timeout:13000})
async function walk(z){
  await page.keyboard.down('w')
  await page.waitForFunction(z=>walkTest.p.z<z,z,{timeout:11000})
  await page.keyboard.up('w')
}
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
    const fox=a.zones.find(v=>v.type==='fox'),split=c.createChannelSplitter(2)
    fox.pan.connect(split)
    for(let i=0;i<2;i++){
      const m=meters[i?'right':'left']=c.createAnalyser()
      m.fftSize=2048
      split.connect(m,i)
    }
    observe('fox',fox.pan)
    observe('rain',a.rain)
    observe('out',a.master)
    const rows=window.meterData=[]
    const v=new Float32Array(2048)
    window.pickLevel=setInterval(()=>{
      const sample={t:c.currentTime,x:fox.x,z:fox.z,pan:fox.pan.pan.value,serial:fox.serial,surface:fox.surface}
      for(let [k,m] of Object.entries(meters)){
        m.getFloatTimeDomainData(v)
        let ss=0,peak=0
        for(let u of v){ss+=u*u;peak=Math.max(peak,Math.abs(u))}
        sample[k]=Math.sqrt(ss/v.length)
        if(k==='out')sample.peak=peak
      }
      rows.push(sample)
    },16)
    window.frameTimes=[]
    function tick(ms){
      if(rec.state!=='recording')return
      frameTimes.push([ms,fox.x])
      requestAnimationFrame(tick)
    }
    rec.start();requestAnimationFrame(tick)
  })
  await sample('departure')
  await walk(-.52)
  await sample('crosswalk')
  await wait(-3.3)
  await sample('approach')
  await wait(-.834)
  await sample('passing')
  const shot=save?await page.screenshot():null
  if(process.argv.includes('--view'))console.log((await page.screenshot({type:'jpeg',quality:86})).toString('base64'))
  await wait(3.45)
  await sample('leaving')
  await walk(-12.236)
  await page.waitForTimeout(976)
  await sample('far')
  const rows=await page.evaluate(()=>{clearInterval(pickLevel);recordMix.stop();return meterData})
  const frames=await page.evaluate(()=>frameTimes)
  const sequence=frames.slice(1).map(([t,x],i)=>({dt:t-frames[i][0],x})).filter(r=>Math.abs(r.x)<3)
  const intervals=sequence.map(r=>r.dt).sort((a,b)=>a-b)
  const performance={n:intervals.length,meanFps:1000*intervals.length/intervals.reduce((a,b)=>a+b,0),
    p95:intervals[Math.floor(.95*intervals.length)],over33:intervals.filter(v=>v>33.4).length}
  const peak=(k,b=rows)=>Math.max(...b.map(r=>r[k]))
  const rms=(b,k)=>Math.sqrt(b.reduce((a,r)=>a+r[k]**2,0)/b.length)
  function interval(start,end){
    const b=rows.filter(r=>r.x>=start&&r.x<end)
    return {n:b.length,fox:rms(b,'fox'),left:rms(b,'left'),right:rms(b,'right'),rain:rms(b,'rain'),out:rms(b,'out')}
  }
  const strikes=rows.filter((r,i)=>r.serial&&rows[i-1]?.serial!==r.serial).map(({x,z,t,surface,serial})=>({x,z,t,surface,serial}))
  const data={stages,errors,performance,strikes,approach:interval(-4.85,-2.04),near:interval(-.83,.83),leave:interval(2,3.45),far:interval(9.49,15),
    peak:peak('peak'),chanPeak:peak('fox'),duration:rows.at(-1).t-rows[0].t}
  console.log(JSON.stringify({...data,strikes:strikes.map(v=>v.surface)}))
  assert.deepEqual(errors,[])
  assert(data.peak<.92&&data.chanPeak>.001)
  assert(data.approach.left>data.approach.right*1.5&&data.leave.right>data.leave.left*1.5)
  assert(data.near.fox>data.far.fox&&data.far.n>15&&data.far.fox<.00002&&!stages.at(-1).active)
  assert(strikes.length>=16&&strikes.some(s=>s.surface==='puddle')&&strikes.some(s=>s.surface==='street'))
  assert(stages.at(-1).travel>16&&stages.at(-1).playerSteps>=15)
  if(save){
    await mkdir(folder)
    const put=(file,content)=>writeFile(folder+'/'+file,content,{flag:'wx'})
    await put('summary.json',JSON.stringify(data,null,2))
    await put('crosswalk.png',shot)
    const webm=Buffer.from(await page.evaluate(()=>recorded),'base64')
    execFileSync('ffmpeg',['-n','-v','error','-i','pipe:0','-b:a','160k','sound/'+name+'.mp3'],{input:webm})
  }
}finally{await close()}
