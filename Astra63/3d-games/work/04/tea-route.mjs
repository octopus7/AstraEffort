// Reuse the actual round 25 aquarium bookmark, then walk only with keys.
import {openGame} from './browser.mjs'
import {writeFile,mkdir,readFile} from 'node:fs/promises'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const name=process.argv[2]||'pot026'
const folder='survey/'+name
await mkdir(folder)
const {x,z,yaw,pitch}=JSON.parse(await readFile('survey/return025/play.json')).frames.find(o=>o.id==='tank').p
const baseline=process.argv.includes('--before')
const {page,errors,close}=await openGame(false,{preview:process.argv.includes('--preview'),
  setup:page=>page.addInitScript(p=>localStorage.setItem('astra:neon-walk:1:spot',JSON.stringify(p)),[x,z,yaw,pitch,false])})
const stages=[]
async function capture(name){
  const s=await page.evaluate(()=>{
    const {audio,p,travel}=walkTest,t=audio.ctx.currentTime
    const {level,pan,serial,struck}=machine
    return {p,travel,t,steps:audio.count,age:t-struck,pan:pan.pan.value,serial,level}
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
    const bar=window.machine=a.zones.find(z=>z.type==='kettle'&&z.z>0)||{pan:c.createStereoPanner(),struck:0,serial:0,level:0}
    observe('roof',a.zones.find(z=>z.type==='canopy'&&Math.abs(z.z+4)<1).pan)
    observe('tank',a.zones.find(z=>z.type==='bubbles').pan)
    observe('brew',bar.pan)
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
  await page.waitForTimeout(510)
  await capture('aquarium')
  await go('a',()=>walkTest.p.z>-.543)
  await capture('approach')
  await go('a',()=>walkTest.p.z>1.758)
  await go('w',()=>walkTest.p.x< -29.917)
  await go('ArrowDown',()=>walkTest.p.pitch<-.073)
  await capture('pour')
  await page.waitForTimeout(625)
  await capture('tea')
  await page.waitForTimeout(2250)
  await capture('rest')
  await go('a',()=>walkTest.p.z>3.312)
  await capture('side')
  await go('d',()=>walkTest.p.z< -5.12)
  await page.waitForTimeout(485)
  await capture('back')
  const rows=await page.evaluate(()=>{clearInterval(pickLevel);recordMix.stop();return meterData})
  const peak=(start,end,channel='brew')=>Math.max(...rows.filter(v=>v.serial===1&&v.age>start&&v.age<end).map(v=>v[channel]))
  const active=rows.filter(a=>a.gain>.4&&a.serial)
  const data={stages,errors,preroll:peak(-.5,-.05),stream:peak(1.32,3.63),start:peak(0,.61),stop:peak(4.13,5.05),
    rain:Math.max(...rows.map(v=>v.rain)),tank:Math.max(...rows.map(v=>v.tank)),roof:Math.max(...rows.map(v=>v.roof)),
    max:Math.max(...rows.map(v=>v.peak)),count:rows.at(-1).serial,after:rows.at(-1).brew,
    pan:[Math.min(...active.map(e=>e.pan)),Math.max(...active.map(e=>e.pan))]}
  console.log(data)
  await writeFile(folder+'/summary.json',JSON.stringify(data,null,2))
  await writeFile(folder+'/meters.json',JSON.stringify(rows))
  await writeFile('sound/'+name+'.webm',Buffer.from(await page.evaluate(()=>recorded),'base64'))
  if(process.argv.includes('--save'))execFileSync('ffmpeg',['-v','error','-i','sound/'+name+'.webm','-b:a','160k','sound/'+name+'.mp3'])
  assert.deepEqual(errors,[])
  if(!baseline){
    assert.equal(data.count,1)
    assert(stages[2].age>1&&stages[2].age<3.74&&stages[4].age>4.5)
    assert(stages[2].steps===stages[4].steps)
    assert(data.stream>.001&&data.start>.001&&data.stop>.001)
    assert(data.max<.93&&data.after<.00001)
    assert(data.pan[0]<-.14&&data.pan[1]>.12)
  }
}finally{await close()}

