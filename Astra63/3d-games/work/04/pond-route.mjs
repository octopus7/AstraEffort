// Walk across the south garden and record the entire headphone mix. Track both pond sources separately.
import {openGame} from './browser.mjs'
import {writeFile,mkdir} from 'node:fs/promises'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const name=process.argv[2]||'pond034',save=process.argv.includes('--save')
const folder='survey/'+name
const {page,errors,close}=await openGame(false,{preview:process.argv.includes('--preview'),
  setup:p=>p.addInitScript(()=>localStorage.setItem('astra:neon-walk:1:spot',JSON.stringify([-.21,25.015,Math.PI,-.326,false])))})

const stages=[]
async function checkpoint(note){
  const s=await page.evaluate(()=>{
    const {audio,p,travel}=walkTest
    return {p,travel,playerSteps:audio.count,t:audio.ctx.currentTime,ctx:audio.ctx.state,
      sources:audio.zones.filter(a=>a.type==='clack'||a.type==='frog').map(a=>({x:a.x,z:a.z,pan:a.pan.pan.value,
      gain:a.node.gain.value,serial:a.serial,struck:a.struck,active:!!a.loops}))}
  })
  stages.push({note,...s})
}
async function walk(key,condition){
  await page.keyboard.down(key)
  await page.waitForFunction(condition,null,{timeout:11000})
  await page.keyboard.up(key)
}

const age=(serial,phase)=>page.waitForFunction(([n,s])=>{
  const a=walkTest.audio,k=a.zones.find(v=>v.type==='clack')
  return k.serial>=n&&a.ctx.currentTime-k.struck>s
},[serial,phase],{timeout:13000})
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
    const cane=a.zones.find(v=>v.type==='clack'),frog=a.zones.find(v=>v.type==='frog')
    observe('stream',cane.pan)
    observe('croak',frog.pan)
    for(const [key,s] of [['pipe',cane],['frog',frog]]){
      const split=c.createChannelSplitter(2)
      s.pan.connect(split)
      for(let i=0;i<2;i++){
        const m=meters[key+(i?'R':'L')]=c.createAnalyser()
        m.fftSize=2048;split.connect(m,i)
      }
    }
    observe('rain',a.rain)
    observe('out',a.master)
    const rows=window.meterData=[]
    const v=new Float32Array(2048)
    window.pickLevel=setInterval(()=>{
      const sample={t:c.currentTime,x:walkTest.p.x,z:walkTest.p.z,n:cane.serial,age:c.currentTime-cane.struck}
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
  await walk('d',()=>walkTest.p.x< -8.078)
  await checkpoint('in front')
  await age(2,.54)
  await checkpoint('pour')
  if(process.argv.includes('--view'))console.log((await page.screenshot({type:'jpeg',quality:83})).toString('base64'))
  await age(2,1.453)
  await checkpoint('knock')
  await age(2,2.21)
  await checkpoint('reply')
  await age(2,3.127)
  await walk('d',()=>walkTest.p.x< -20.142)
  await page.waitForTimeout(648)
  await checkpoint('far')
  const rows=await page.evaluate(()=>{clearInterval(pickLevel);recordMix.stop();return meterData})
  const rms=(b,k)=>Math.sqrt(b.reduce((a,r)=>a+r[k]**2,0)/b.length)
  const interval=b=>({n:b.length,pipeL:rms(b,'pipeL'),pipeR:rms(b,'pipeR'),frogL:rms(b,'frogL'),frogR:rms(b,'frogR'),
    water:rms(b,'stream'),frog:rms(b,'croak'),rain:rms(b,'rain'),out:rms(b,'out')})
  const max=(b,k)=>b.reduce((m,v)=>v[k]>m[k]?v:m,b[0])
  const nearby=rows.filter(v=>v.n===2&&v.age<3.1&&v.age>0)
  const knock=max(nearby.filter(v=>v.age>1.2&&v.age<1.7),'stream')
  const reply=nearby.find(v=>v.croak>.001)
  const data={stages,errors,near:interval(nearby),far:interval(rows.filter(r=>r.x< -19.49)),knock,reply,
    approach:interval(rows.filter(r=>r.x< -3&&r.x> -5.526)),leave:interval(rows.filter(r=>r.x< -11&&r.x> -14.012)),
    peak:max(rows,'peak').peak,duration:rows.at(-1).t-rows[0].t}
  console.log(JSON.stringify(data))
  assert.deepEqual(errors,[])
  assert(data.peak<.94&&data.near.water>.0005&&data.near.frog>.0005)
  assert(data.approach.pipeR>data.approach.pipeL*1.5&&data.leave.pipeL>data.leave.pipeR*1.5)
  assert(data.near.frogR>data.near.frogL*1.5&&data.near.pipeL>data.near.pipeR*1.1)
  assert(data.far.n>15&&data.far.water<.00002&&data.far.frog<.00002&&stages.at(-1).sources.every(a=>!a.active))
  assert(stages.at(-1).travel>19.8&&stages.at(-1).playerSteps>=20)
  assert(knock.age>1.402&&knock.age<1.57&&reply.age>2.044&&reply.age<2.253)
  if(process.argv.includes('--listen')){
    const data=Buffer.from(await page.evaluate(()=>recorded),'base64')
    const sound=execFileSync('ffmpeg',['-v','error','-i','pipe:0','-t','13.7','-f','mp3','-b:a','112k','pipe:1'],{input:data})
    console.log(sound.toString('base64'))
  }
  if(save){
    await mkdir(folder)
    const put=(file,content)=>writeFile(folder+'/'+file,content,{flag:'wx'})
    await put('summary.json',JSON.stringify(data,null,2))
    const webm=Buffer.from(await page.evaluate(()=>recorded),'base64')
    execFileSync('ffmpeg',['-n','-v','error','-i','pipe:0','-b:a','160k','sound/'+name+'.mp3'],{input:webm})
  }
}finally{await close()}




