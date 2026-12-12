// Start at a valid stored spot in the canal lane. Every subsequent move uses the keyboard.
import {openGame} from './browser.mjs'
import {writeFile,mkdir,readFile} from 'node:fs/promises'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const name=process.argv[2]||'cruise030'
const save=process.argv.includes('--save')
const folder='survey/'+name
const pose=JSON.parse(await readFile('survey/old030/pose.json'))
const {x,z,yaw,pitch}=pose
const {page,errors,close}=await openGame(false,{preview:process.argv.includes('--preview'),
  setup:page=>page.addInitScript(p=>localStorage.setItem('astra:neon-walk:1:spot',JSON.stringify(p)),[x,z,yaw,pitch,false])})
const stages=[]
async function sample(name){
  const s=await page.evaluate(()=>{
    const {p,audio,travel,rest}=walkTest
    const {boat,hull,center}=audio.railState
    return {p,travel,steps:audio.count,t:audio.ctx.currentTime,boat,hull,center,seated:!!rest.seated,pan:audio.waterfront.motor.pan.value}
  })
  stages.push({...s,name})
}
async function go(k,cond){
  await page.keyboard.down(k)
  await page.waitForFunction(cond,null,{timeout:13000})
  await page.keyboard.up(k)
}
try{
  assert.equal(await page.locator('#start').textContent(),'Resume walk')
  await page.click('#start')
  await page.waitForFunction(()=>walkTest.audio.railState?.pass===0&&walkTest.audio.railState.center>43)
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
    const w=a.waterfront,split=c.createChannelSplitter(2)
    w.motor.connect(split)
    for(let i=0;i<2;i++){
      const m=meters[i?'right':'left']=c.createAnalyser()
      m.fftSize=2048
      split.connect(m,i)
    }
    observe('ferry',w.motor)
    observe('bank',w.shore)
    observe('train',...w.nodes.map(n=>n.pan))
    observe('rain',a.rain)
    observe('out',a.master)
    let rows=window.meterData=[]
    let v=new Float32Array(2048)
    window.pickLevel=setInterval(()=>{
      let sample={t:c.currentTime,x:a.railState.boat,gain:a.railState.hull,pan:w.motor.pan.value,engine:!!w.engine,freq:w.engine?.[2].frequency.value}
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
  await sample('departure')
  await page.waitForFunction(()=>walkTest.audio.railState.boat> -6)
  await sample('approach')
  await page.waitForFunction(()=>walkTest.audio.railState.pass===0&&walkTest.audio.railState.center>101.35)
  await sample('alongside')
  assert.deepEqual(stages.at(-1).p,pose)
  const shot=save?await page.screenshot():null
  await page.waitForFunction(()=>walkTest.audio.railState.boat>16)
  await sample('passing')
  await page.waitForFunction(()=>walkTest.audio.railState.boat>30)
  await go('s',()=>walkTest.p.z> -25.48)
  await go('d',()=>walkTest.p.x>8.116)
  await go('ArrowRight',()=>walkTest.p.yaw< -3.115)
  await go('w',()=>walkTest.p.z> -24.613)
  await sample('bench')
  await page.keyboard.press('e')
  await page.waitForFunction(()=>walkTest.rest.seated&&!walkTest.rest.motion,null,{timeout:4000})
  await page.waitForTimeout(1903)
  await sample('seated')
  const rows=await page.evaluate(()=>{clearInterval(pickLevel);recordMix.stop();return meterData})
  await go('w',()=>!walkTest.rest.seated&&walkTest.p.z< -26.87)
  await sample('stand')
  const peak=(k,b=rows)=>Math.max(...b.map(r=>r[k]))
  const rms=(b,k)=>Math.sqrt(b.reduce((a,r)=>a+r[k]**2,0)/b.length)
  function interval(start,end){
    const b=rows.filter(r=>r.x>start&&r.x<end),hz=b.filter(r=>r.freq)
    return {n:b.length,hz:hz.length?hz.reduce((sum,v)=>sum+v.freq,0)/hz.length:null,left:rms(b,'left'),right:rms(b,'right'),ferry:rms(b,'ferry'),bank:rms(b,'bank'),
      train:rms(b,'train'),out:rms(b,'out'),engine:b.some(v=>v.engine)}
  }
  const data={stages,errors,approach:interval(-9,-4),near:interval(4,8),leave:interval(14,19),
    bench:interval(42,58),peak:peak('peak'),chanPeak:peak('ferry'),trainPeak:peak('train')}
  console.log(JSON.stringify(data,null,2))
  assert.deepEqual(errors,[])
  assert(data.peak<.91&&data.chanPeak>.005&&data.trainPeak>.0002)
  assert(data.approach.left>data.approach.right*1.5&&data.leave.right>data.leave.left*1.5)
  assert(data.near.ferry>data.approach.ferry&&data.near.ferry>data.leave.ferry)
  assert(data.bench.n>12&&data.bench.ferry<.00001&&!data.bench.engine)
  assert(stages.at(-2).seated&&!stages.at(-1).seated&&stages.at(-1).travel>8)
  if(save){
    await mkdir(folder)
    const put=(file,content)=>writeFile(folder+'/'+file,content,{flag:'wx'})
    await put('summary.json',JSON.stringify(data,null,2))
    await put('boat.png',shot)
    const webm=Buffer.from(await page.evaluate(()=>recorded),'base64')
    execFileSync('ffmpeg',['-n','-v','error','-i','pipe:0','-b:a','160k','sound/'+name+'.mp3'],{input:webm})
  }
}finally{await close()}
