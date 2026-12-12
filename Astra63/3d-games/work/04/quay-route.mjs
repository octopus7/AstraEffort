// Reuse the actual round 27 canal position, then walk only with keys.
import {openGame} from './browser.mjs'
import {writeFile,mkdir,readFile} from 'node:fs/promises'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const name=process.argv[2]||'river028'
const folder='survey/'+name
await mkdir(folder)
const {x,z,yaw,pitch}=JSON.parse(await readFile('survey/tide027/summary.json')).stages.at(-1).p
const baseline=process.argv.includes('--before')
const {page,errors,close}=await openGame(false,{preview:process.argv.includes('--preview'),
  setup:page=>page.addInitScript(p=>localStorage.setItem('astra:neon-walk:1:spot',JSON.stringify(p)),[x,z,yaw,pitch,false])})
const stages=[]
async function capture(name){
  const s=await page.evaluate(()=>{
    const {audio,p,travel}=walkTest,t=audio.ctx.currentTime
    return {p,travel,t,steps:audio.count,train:audio.railState}
  })
  await page.screenshot({path:folder+'/'+name+'.png'})
  stages.push({...s,name})
}
async function go(k,cond){
  await page.keyboard.down(k)
  await page.waitForFunction(cond,null,{timeout:17000})
  await page.keyboard.up(k)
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
    const split=(name,nodes)=>{
      const stereo=c.createGain(),lr=c.createChannelSplitter(2)
      stereo.channelCount=2;stereo.channelCountMode='explicit'
      for(const n of nodes)n.connect(stereo)
      stereo.connect(lr)
      for(let i of [0,1]){
        const dst=meters[name+(i?'R':'L')]=c.createAnalyser()
        dst.fftSize=2048;lr.connect(dst,i)
      }
    }
    const w=a.waterfront
    split('shore',w.panners||[w.shore])
    split('axle',w.nodes.map(n=>n.pan))
    split('games',a.zones.filter(v=>v.type==='arcade').map(n=>n.pan))
    observe('rain',a.rain)
    observe('out',a.master)
    let rows=window.meterData=[]
    let v=new Float32Array(2048)
    window.pickLevel=setInterval(()=>{
      let sample={t:c.currentTime,x:walkTest.p.x,z:walkTest.p.z,yaw:walkTest.p.yaw,...a.railState}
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
  await page.waitForTimeout(482)
  await capture('start')
  await go('d',()=>walkTest.p.z> -24.91)
  await go('w',()=>walkTest.p.x> -15.76)
  await capture('arcade')
  await go('w',()=>walkTest.p.x> -1.36)
  await capture('corner')
  await go('ArrowLeft',()=>walkTest.p.yaw> -.021)
  await go('w',()=>walkTest.p.z< -28.005)
  await go('ArrowDown',()=>walkTest.p.pitch< -.272)
  await capture('ripples')
  await page.waitForTimeout(1376)
  await capture('water')
  await go('ArrowUp',()=>walkTest.p.pitch> .077)
  await page.waitForFunction(()=>walkTest.audio.railState.pass===1&&walkTest.audio.railState.center<38)
  await capture('lead')
  await page.waitForFunction(()=>walkTest.audio.railState.center<1.54)
  await capture('train')
  await page.waitForFunction(()=>walkTest.audio.railState.center< -37)
  await capture('tail')
  await go('ArrowLeft',()=>walkTest.p.yaw>1.091)
  await capture('drift')
  await go('ArrowLeft',()=>walkTest.p.yaw>1.542)
  await page.waitForTimeout(639)
  await capture('west')
  const rows=await page.evaluate(()=>{clearInterval(pickLevel);recordMix.stop();return meterData})
  const peak=k=>Math.max(...rows.map(v=>v[k]))
  function segment(name,pred){
    const section=rows.filter(pred),rms=ch=>Math.sqrt(section.reduce((s,v)=>s+v[name+ch]**2,0)/section.length)
    return {left:rms('L'),right:rms('R'),samples:section.length}
  }
  const data={stages,errors,levels:Object.fromEntries(['rain','out','peak'].map(k=>[k,peak(k)])),
    east:segment('shore',v=>v.yaw< -1.51&&v.x> -17.4),west:segment('shore',v=>v.yaw>1.53),
    north:segment('shore',v=>Math.abs(v.yaw)<.051&&v.z< -27.9),games:segment('games',v=>v.x< -10),
    arrive:segment('axle',v=>v.pass===1&&v.center<46&&v.center>16),
    depart:segment('axle',v=>v.pass===1&&v.center< -22&&v.center> -42&&Math.abs(v.yaw)<.051)}
  console.log(data)
  await writeFile(folder+'/summary.json',JSON.stringify(data,null,2))
  await writeFile(folder+'/meters.json',JSON.stringify(rows))
  await writeFile('sound/'+name+'.webm',Buffer.from(await page.evaluate(()=>recorded),'base64'))
  if(process.argv.includes('--save'))execFileSync('ffmpeg',['-v','error','-i','sound/'+name+'.webm','-b:a','160k','sound/'+name+'.mp3'])
  assert.deepEqual(errors,[])
  assert(data.levels.peak<.96&&data.games.right>data.games.left&&data.arrive.right>data.arrive.left&&data.depart.left>data.depart.right)
  if(!baseline)assert(data.east.left>1.7*data.east.right&&data.west.right>1.7*data.west.left)
}finally{await close()}

