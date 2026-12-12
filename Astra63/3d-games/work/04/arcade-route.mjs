// Walk directly from spawn to the near arcade, recording all three cabinet outputs.
import {openGame} from './browser.mjs'
import {writeFile,mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const name=process.argv[2]||'arcade018',folder='survey/'+name
await mkdir(folder)
const {page,errors,close}=await openGame(false,{preview:process.argv.includes('--preview')})
const stages=[]
async function go(k,cond){
  await page.keyboard.down(k)
  await page.waitForFunction(cond,null,{timeout:12000})
  await page.keyboard.up(k)
}
import {execFileSync} from 'node:child_process'
import {loadImage,createCanvas} from '@napi-rs/canvas'
async function at(name){
  const st=await page.evaluate(()=>{
    const {p,travel,audio}=walkTest
    return {p,travel,t:audio.ctx.currentTime,steps:audio.count,
      machines:cabs.map(k=>({x:k.x,z:k.z,index:k.id,pan:k.pan.pan.value,level:k.level,events:k.serial,age:audio.ctx.currentTime-k.struck}))}
  })
  stages.push({name,...st})
  return page.screenshot({path:folder+'/'+name+'.png'})
}
async function compare(buf1,buf2){
  async function pixels(buf){
    let c=createCanvas(1280,720).getContext('2d')
    c.drawImage(await loadImage(buf),0,0)
    return c.getImageData(0,0,1280,720).data
  }
  let a=await pixels(buf1),b=await pixels(buf2)
  return [326,640,954].map(x=>{
    let changed=0
    for(let j=322;j<=448;j++)for(let i=x-91;i<=x+91;i++){
      let k=(1280*j+i)*4
      if(Math.max(Math.abs(a[k]-b[k]),Math.abs(a[k+1]-b[k+1]),Math.abs(a[k+2]-b[k+2]))>=36)changed++
    }
    return +(100*changed/(127*183)).toFixed(2)
  })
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
    const cabs=window.cabs=a.zones.filter(z=>z.type==='arcade'&&z.x>3&&z.x<3.5&&z.z>2&&z.z<5).sort((a,b)=>a.id-b.id)
    cabs.forEach((k,i)=>observe(i,k.pan))
    observe('out',a.master)
    observe('rain',a.roof)
    const v=new Float32Array(2048)
    const rows=window.rows=[]
    window.poll=setInterval(()=>{
      let row={t:c.currentTime,z:walkTest.p.z}
      for(let [name,an] of Object.entries(meters)){
        an.getFloatTimeDomainData(v)
        let ss=0,peak=0
        for(const x of v){ss+=x*x;peak=Math.max(peak,Math.abs(x))}
        row[name]=Math.sqrt(ss/2048)
        if(name==='out')row.peak=peak
      }
      row.events=cabs.map(k=>k.struck)
      row.pan=cabs.map(k=>k.pan.pan.value)
      rows.push(row)
    },18)
    rec.start()
  })
  await at('start')
  await go('w',()=>walkTest.p.z<3.454)
  await go('ArrowRight',()=>walkTest.p.yaw<-1.555)
  await at('approach')
  await go('w',()=>walkTest.p.x>=1.846)
  await page.waitForTimeout(490)
  const beat=i=>page.waitForFunction(i=>{const dt=walkTest.audio.ctx.currentTime-cabs[i].struck;return dt>.109&&dt<.287},i,{timeout:12000})
  await beat(1)
  const a=await at('row')
  await page.waitForTimeout(811)
  const b=await at('motion')
  const changed=await compare(a,b)
  await go('w',()=>walkTest.p.x>=2.739)
  await page.waitForTimeout(479)
  await at('center')
  await go('d',()=>walkTest.p.z>=4.486)
  await page.waitForTimeout(496)
  await at('right')
  await go('a',()=>walkTest.p.z<=2.435)
  await page.waitForTimeout(494)
  await at('left')
  await go('d',()=>walkTest.p.z>=3.452)
  await page.waitForTimeout(358)
  await beat(1)
  await at('heart')
  await page.waitForTimeout(803)
  const rows=await page.evaluate(()=>{clearInterval(poll);recordMix.stop();return window.rows})
  const max=key=>Math.max(...rows.map(r=>r[key]))
  const maxRms=[max(0),max(1),max(2)],counts=[0,1,2].map(i=>new Set(rows.map(r=>r.events[i]).filter(t=>t>0)).size)
  let events=[]
  for(let i=0;i<3;i++)for(let t of new Set(rows.map(r=>r.events[i])))if(t>0){
    const batch=rows.filter(r=>r.t>=t&&r.t<t+.65)
    if(batch.length)events.push({i,t,maxRms:Math.max(...batch.map(r=>r[i])),pan:batch[0].pan[i]})
  }
  events.sort((a,b)=>a.t-b.t)
  const minGap=Math.min(...events.slice(1).map((e,i)=>e.t-events[i].t))
  const proof={stages,changed,maxRms,maxRain:max('rain'),maxOutput:max('out'),peak:max('peak'),counts,events,minGap,errors}
  console.log(stages.map(s=>[s.name,s.p.x,s.p.z,s.travel,s.steps,s.machines.map(m=>m.pan.toFixed(3))]))
  console.log({maxRms,counts,changed,minGap,peak:proof.peak,events,errors})
  await writeFile(folder+'/summary.json',JSON.stringify(proof,null,2))
  await writeFile(folder+'/meters.json',JSON.stringify(rows))
  await writeFile('sound/'+name+'.webm',Buffer.from(await page.evaluate(()=>recorded),'base64'))
  execFileSync('ffmpeg',['-v','error','-i','sound/'+name+'.webm','-b:a','160k','sound/'+name+'.mp3'])
  assert.deepEqual(errors,[])
  assert(stages[2].travel===stages[3].travel&&changed.every(delta=>delta>3))
  assert(stages[4].machines[0].pan<-.65&&Math.abs(stages[4].machines[1].pan)<.13&&stages[4].machines[2].pan>.65)
  assert(stages[5].machines[1].pan<-.64&&stages[6].machines[1].pan>.64)
  assert(stages[6].p.x>2.61&&Math.abs(stages[6].p.x-stages[5].p.x)<.1)
  assert(maxRms.every(v=>v>.001)&&counts.every(v=>v>0)&&minGap>1.75&&proof.peak<.97)
}finally{await close()}
