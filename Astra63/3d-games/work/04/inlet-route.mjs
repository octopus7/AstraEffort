// Follow the main road on foot and tap the master, shoe and three localized drain outputs.
import {surfaceAt,drains} from './street.js'
import {openGame} from './browser.mjs'
import {writeFile,mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const name=process.argv[2]||'inlets021',folder='survey/'+name
await mkdir(folder)
const {page,errors,close}=await openGame(false,{preview:process.argv.includes('--preview')})
const stages=[]
async function go(k,cond){
  await page.keyboard.down(k)
  await page.waitForFunction(cond,null,{timeout:12000})
  await page.keyboard.up(k)
}
import {execFileSync} from 'node:child_process'

async function at(name){
  const st=await page.evaluate(()=>{
    const {p,travel,audio}=walkTest
    return {p,travel,t:audio.ctx.currentTime,steps:audio.count,playing:walkTest.playing}
  })
  stages.push({name,...st})
  await page.screenshot({path:folder+'/'+name+'.png'})
}
try{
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

    const list=a.zones.filter(z=>z.type==='runoff')
    list.slice(0,3).forEach((k,i)=>observe(i,k.pan))
    observe('out',a.master)
    observe('shoes',a.left,a.right)
    const step=a.step.bind(a)
    window.strides=[]
    a.step=(x,z,d)=>{
      step(x,z,d)
      strides.push({x,z,n:a.count,t:c.currentTime,surface:a.surface,variant:a.variant})
    }
    const v=new Float32Array(2048),rows=window.rows=[]
    window.poll=setInterval(()=>{
      const {x,z}=walkTest.p
      let row={t:c.currentTime,x,z,steps:a.count,surface:a.surface,running:list.filter(m=>m.loops?.length).length}
      for(let [name,an] of Object.entries(meters)){
        an.getFloatTimeDomainData(v)
        let ss=0,peak=0
        for(const x of v){ss+=x*x;peak=Math.max(peak,Math.abs(x))}
        row[name]=Math.sqrt(ss/2048)
        if(name==='out')row.peak=peak
      }
      rows.push(row)
    },16)
    rec.start()
  })
  await go('w',()=>walkTest.p.z<13.52)
  await go('ArrowDown',()=>walkTest.p.pitch<=-.9)
  await at('cat')
  await page.waitForTimeout(416)
  await at('flow')
  await go('w',()=>walkTest.p.z<12.307)
  await at('iron')
  await go('ArrowUp',()=>walkTest.p.pitch>-.114)
  await go('w',()=>walkTest.p.z< -2.18)
  await go('ArrowDown',()=>walkTest.p.pitch<=-.95)
  await at('fish')
  await go('w',()=>walkTest.p.z< -4.15)
  await go('ArrowUp',()=>walkTest.p.pitch>-.061)
  await page.keyboard.down('ArrowRight')
  await page.waitForFunction(()=>walkTest.p.yaw<.049)
  await page.keyboard.up('ArrowRight')
  await go('w',()=>walkTest.p.z< -13.92)
  await go('ArrowDown',()=>walkTest.p.pitch<=-.96)
  await at('flower')
  await go('w',()=>walkTest.p.z< -15.256)
  await go('ArrowUp',()=>walkTest.p.pitch>.12)
  await go('w',()=>walkTest.p.z< -19.43)
  await at('north')
  await page.waitForTimeout(657)
  const {rows,steps}=await page.evaluate(()=>{
    clearInterval(poll);recordMix.stop()
    return {rows:window.rows,steps:strides}
  })
  const peak=Math.max(...rows.map(r=>r.peak)),maxLoops=Math.max(...rows.map(r=>r.running))
  const iron=steps.filter(s=>s.surface==='iron')
  const channel=drains.slice(0,3).map(([x,z],i)=>{
    const nearby=rows.filter(r=>Math.hypot(x-r.x,z-r.z)<.84)
    let far=rows.filter(r=>Math.hypot(x-r.x,z-r.z)>6.4)
    return {near:Math.max(...nearby.map(r=>r[i])),far:Math.max(...far.map(r=>r[i])),end:rows.at(-1)[i]}
  })
  for(let s of steps){
    const selected=rows.filter(r=>r.t>s.t&&r.t<s.t+.34)
    s.shoePeakRms=Math.max(...selected.map(r=>r.shoes))
  }
  const bag=steps.reduce((map,s)=>{(map[s.surface]??=[]).push(s.shoePeakRms);return map},{})
  console.log(stages.map(q=>[q.name,q.p.x,q.p.z,q.travel,q.t,q.steps]),iron,channel,{maxLoops,peak},Object.entries(bag).map(([k,v])=>[k,v.length,v.reduce((s,t)=>s+t,0)/v.length]))
  await writeFile(folder+'/summary.json',JSON.stringify({stages,steps,channel,maxLoops,peak,errors},null,2))
  await writeFile(folder+'/meters.json',JSON.stringify(rows))
  await writeFile('sound/'+name+'.webm',Buffer.from(await page.evaluate(()=>recorded),'base64'))
  if(!process.argv.includes('--preview'))execFileSync('ffmpeg',['-v','error','-i','sound/'+name+'.webm','-b:a','160k','sound/'+name+'.mp3'])
  for(let s of steps)assert.equal(s.surface,surfaceAt(s.x,s.z))
  assert.deepEqual(errors,[])
  assert(iron.length>=2&&iron.every(s=>s.shoePeakRms>.003))
  assert(channel.every(p=>p.near>.001&&p.far<.0001))
  assert(peak<.95&&maxLoops===1)
}finally{await close()}
