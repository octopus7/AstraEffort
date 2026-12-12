// Reuse the actual round 26 northern tea stand position, then walk only with keys.
import {openGame} from './browser.mjs'
import {writeFile,mkdir,readFile} from 'node:fs/promises'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const name=process.argv[2]||'glass027'
const folder='survey/'+name
await mkdir(folder)
const {x,z,yaw,pitch}=JSON.parse(await readFile('survey/touch026/checks.json')).data[0].p
const baseline=process.argv.includes('--before')
const {page,errors,close}=await openGame(false,{preview:process.argv.includes('--preview'),
  setup:page=>page.addInitScript(p=>localStorage.setItem('astra:neon-walk:1:spot',JSON.stringify(p)),[x,z,yaw,pitch,false])})
const stages=[]
async function capture(name){
  const s=await page.evaluate(()=>{
    const {audio,p,travel}=walkTest,t=audio.ctx.currentTime
    const {level,pan,serial,struck}=machine
    return {p,travel,t,steps:audio.count,age:t-struck,pan:pan.pan.value,serial,level,roof:audio.roof.frequency.value,shore:audio.railState.shore}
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
    const shells=a.zones.filter(z=>z.type==='glass')
    const bar=window.machine=shells.find(z=>z.id===0)||{pan:c.createStereoPanner(),struck:0,serial:0,level:0}
    observe('roof',a.zones.find(z=>z.type==='canopy'&&z.z< -22).pan)
    observe('shore',a.waterfront.shore)
    observe('glass',...shells.map(z=>z.pan))
    for(let i of [0,1,2])observe('bell'+i,...shells.filter(v=>v.id===i).map(z=>z.pan))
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
      rows.push(sample)
    },15)
    rec.start()
  })
  await page.waitForTimeout(741)
  await capture('tea')
  await go('d',()=>walkTest.p.z< -24.66)
  await capture('flower')
  await go('d',()=>walkTest.p.z< -27.03)
  await capture('wall')
  await go('w',()=>walkTest.p.x< -30.049)
  await capture('bells')
  await page.waitForTimeout(1535)
  await capture('swing')
  await go('a',()=>walkTest.p.z> -25.553)
  await go('ArrowRight',()=>walkTest.p.yaw< -1.548)
  await capture('turn')
  await go('w',()=>walkTest.p.x> -25.381)
  await capture('gate')
  await go('w',()=>walkTest.p.x> -19.453)
  await page.waitForTimeout(443)
  await capture('canal')
  const rows=await page.evaluate(()=>{clearInterval(pickLevel);recordMix.stop();return meterData})
  const peak=k=>Math.max(...rows.map(v=>v[k]))
  const data={stages,errors,levels:Object.fromEntries(['roof','shore','glass','bell0','bell1','bell2','rain','out','peak'].map(k=>[k,peak(k)])),
    last:rows.at(-1),onsets:[0,1,2].map(i=>rows.find(v=>v['bell'+i]>.0001)?.t),
    pan:[Math.min(...rows.map(e=>e.pan)),Math.max(...rows.map(e=>e.pan))]}
  console.log(data)
  await writeFile(folder+'/summary.json',JSON.stringify(data,null,2))
  await writeFile(folder+'/meters.json',JSON.stringify(rows))
  await writeFile('sound/'+name+'.webm',Buffer.from(await page.evaluate(()=>recorded),'base64'))
  if(process.argv.includes('--save'))execFileSync('ffmpeg',['-v','error','-i','sound/'+name+'.webm','-b:a','160k','sound/'+name+'.mp3'])
  assert.deepEqual(errors,[])
  assert(stages[0].roof<1600&&stages.at(-1).roof>13000)
  assert(data.levels.shore>.0001&&data.levels.roof>.0001)
  assert(data.levels.peak<.94&&data.last.glass<1e-5&&data.last.roof<1e-5)
  if(!baseline){
    assert([0,1,2].every(i=>data.levels['bell'+i]>.001))
    assert(data.pan[0]<-.14&&data.pan[1]>.12)
  }
}finally{await close()}

