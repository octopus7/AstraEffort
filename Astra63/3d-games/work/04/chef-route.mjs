// Start at a valid stored spot in the canal lane. Every subsequent move uses the keyboard.
import {openGame} from './browser.mjs'
import {writeFile,mkdir,readFile} from 'node:fs/promises'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const name=process.argv[2]||'chef029'
const save=process.argv.includes('--save'),baseline=process.argv.includes('--before')
const folder='survey/'+name
const pose=JSON.parse(await readFile('survey/old029/pose.json'))
const {x,z,yaw,pitch}=pose
const {page,errors,close}=await openGame(false,{preview:process.argv.includes('--preview'),
  setup:page=>page.addInitScript(p=>localStorage.setItem('astra:neon-walk:1:spot',JSON.stringify(p)),[x,z,yaw,pitch,false])})
const stages=[]
async function sample(name){
  const s=await page.evaluate(()=>{
    const {audio,p,travel}=walkTest,t=audio.ctx.currentTime
    const {level,pan,serial,struck}=machine
    return {p,travel,t,steps:audio.count,age:t-struck,pan:pan.pan.value,serial,level}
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
  await page.evaluate(baseline=>{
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
    const bar=window.machine=a.zones.find(z=>baseline?z.type==='kitchen'&&z.x>0&&z.z< -21:z.type==='noodles')
    const stereo=a.zones.find(z=>z.type==='music'&&z.x===14&&z.z< -21)
    observe('bar',bar.pan)
    meters.bar.smoothingTimeConstant=0
    const split=c.createChannelSplitter(2)
    bar.pan.connect(split)
    for(let i=0;i<2;i++){
      const m=meters[i?'right':'left']=c.createAnalyser()
      m.fftSize=2048
      split.connect(m,i)
    }
    observe('recordStore',stereo.pan,stereo.second.pan)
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
      meters.bar.getFloatFrequencyData(v)
      sample.ring=Math.max(...v.slice(Math.floor(790*2048/c.sampleRate),Math.ceil(845*2048/c.sampleRate)+1))
      rows.push(sample)
    },15)
    rec.start()
  },baseline)
  await page.waitForFunction(()=>machine.serial&&walkTest.audio.ctx.currentTime-machine.struck>2.055)
  await sample('lift')
  assert.deepEqual(stages[0].p,pose)
  const shot=save?await page.screenshot():null
  await page.waitForFunction(()=>walkTest.audio.ctx.currentTime-machine.struck>=4.7)
  await sample('lower')
  await page.keyboard.down('w')
  await page.waitForTimeout(876)
  await page.keyboard.up('w')
  await sample('edge')
  await go('s',()=>walkTest.p.z< -25.056)
  await go('d',()=>walkTest.p.x<2.63)
  await sample('west')
  await go('a',()=>walkTest.p.x>10.047)
  await sample('east')
  await go('a',()=>walkTest.p.x>14.335)
  await go('w',()=>walkTest.p.z> -23.51)
  await page.waitForTimeout(960)
  await sample('records')
  const rows=await page.evaluate(()=>{clearInterval(pickLevel);recordMix.stop();return meterData})
  const peak=(k,batch=rows)=>Math.max(0,...batch.map(v=>v[k]))
  const side=s=>rows.filter(v=>Math.abs(v.z+25.1)<.4&&(v.x-5.948)*s>2&&v.gain>.051)
  const rms=(batch,k)=>Math.sqrt(batch.reduce((n,r)=>n+r[k]**2,0)/batch.length)
  const direction=s=>{const a=side(s);return {samples:a.length,left:rms(a,'left'),right:rms(a,'right')}}
  const lift=rows.filter(v=>v.serial===1&&v.age<4.67)
  const taps=[0,.183,4.31].map(dt=>peak('bar',lift.filter(v=>v.age>=dt&&v.age<dt+.132)))
  const ringDb=[0,.183,4.31,2.3].map(dt=>Math.max(...lift.filter(v=>v.age>=dt&&v.age<dt+.132).map(v=>v.ring)))
  const data={stages,errors,taps,ringDb,west:direction(-1),east:direction(1),
    levels:Object.fromEntries(['rain','bar','left','right','out','peak','recordStore'].map(k=>[k,peak(k)])),
    atCounter:rms(lift,'bar'),atRecordStore:rms(rows.slice(-30),'bar'),vinyl:rms(rows.slice(-50),'recordStore'),
    pan:[Math.min(...rows.map(e=>e.pan)),Math.max(...rows.map(e=>e.pan))]}
  console.log(JSON.stringify(data,null,2))
  assert.deepEqual(errors,[])
  assert(data.levels.peak<.93&&data.levels.bar>.002&&data.atRecordStore<.00001&&data.vinyl>.0001)
  assert(stages.at(-1).travel>19&&stages.at(-1).steps>=18)
  if(!baseline){
    assert(Math.abs(stages[2].p.z+22.09)<.002)
    assert(data.west.left>data.west.right*1.4&&data.east.right>data.east.left*1.4)
    assert(taps.every(v=>v>.002))
    assert(ringDb[0]>ringDb[3]&&ringDb[2]>ringDb[3])
  }
  if(save||baseline){
    if(save)await mkdir(folder)
    const put=(file,content)=>writeFile(folder+'/'+file,content,{flag:'wx'})
    await put('summary.json',JSON.stringify(data,null,2))
    if(save){
      await put('serve.png',shot)
      const webm=Buffer.from(await page.evaluate(()=>recorded),'base64')
      execFileSync('ffmpeg',['-n','-v','error','-i','pipe:0','-b:a','160k','sound/'+name+'.mp3'],{input:webm})
    }
  }
}finally{await close()}
