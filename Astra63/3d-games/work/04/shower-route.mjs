// Compare the same walk below both roofs in the local build and the public game.
import {openGame} from './browser.mjs'
import {writeFile,mkdir} from 'node:fs/promises'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const name=process.argv[2]||'shower017'
const folder='survey/'+name
await mkdir(folder)
const {page,errors,close}=await openGame(false,{preview:process.argv.includes('--preview')})
const stages=[]
async function capture(name){
  const s=await page.evaluate(()=>{
    const {audio,p,travel}=walkTest,t=audio.ctx.currentTime
    return {p,travel,t,steps:audio.count,rain:audio.rain.gain.value,cutoff:audio.roof.frequency.value,fabric:awn.map(x=>x.level),age:walkTest.impacts[focusDrop].z}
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
    const awn=window.awn=a.zones.filter(z=>z.type==='awning').sort((a,b)=>a.x-b.x)
    const drips=window.drips=a.zones.filter(z=>z.type==='drip')
    window.focusDrop=drips.findIndex(k=>k.x<0&&Math.abs(k.z-10)<.35)
    observe('clothL',awn[0].pan);observe('clothR',awn[1].pan)
    observe('drain',...drips.map(z=>z.pan));observe('street',a.roof)
    observe('focus',drips[focusDrop].pan)
    let hits=window.hits=[],last=Array(drips.length).fill(0)
    const check=()=>{
      walkTest.impacts.forEach(({x,y,z},i)=>{
        const d=drips[i]
        if(d.serial&&z>=0&&z<.41&&last[i]!==d.serial){
          last[i]=d.serial
          hits.push({i,serial:d.serial,level:d.level,age:z,scheduled:d.struck,detected:c.currentTime,error:Math.hypot(x-d.x,y-d.z)})
        }
      })
      requestAnimationFrame(check)
    }
    check()
    observe('out',a.master)
    let rows=window.meterData=[]
    let v=new Float32Array(2048)
    window.pickLevel=setInterval(()=>{
      let sample={t:c.currentTime,pos:walkTest.p.x,hz:a.roof.frequency.value,pan:drips[focusDrop].pan.pan.value,age:walkTest.impacts[focusDrop].z}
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
  await page.waitForTimeout(905)
  await capture('start')
  await go('w',()=>walkTest.p.z<10.408)
  await go('a',()=>walkTest.p.x<-2.682)
  await go('ArrowRight',()=>walkTest.p.yaw<-.582)
  await go('ArrowUp',()=>walkTest.p.pitch>.181)
  const phase=(a,b)=>page.waitForFunction(([a,b])=>{const t=walkTest.impacts[focusDrop].z;return t>=a&&t<b},[a,b],{timeout:6800})
  await page.waitForTimeout(813)
  await phase(-.56,-.415)
  await capture('under')
  await page.keyboard.press('c')
  await go('ArrowRight',()=>walkTest.p.yaw<-.928)
  await go('ArrowDown',()=>walkTest.p.pitch<-.463)
  await phase(-.32,-.22)
  await capture('fall')
  await phase(-.026,.064)
  await capture('impact')
  await phase(.23,.42)
  await capture('crest')
  await page.keyboard.press('c')
  await go('ArrowUp',()=>walkTest.p.pitch>=.173)
  await go('ArrowLeft',()=>walkTest.p.yaw>=.008)
  await go('d',()=>walkTest.p.x>-.026)
  await page.waitForTimeout(1172)
  await capture('street')
  await go('d',()=>walkTest.p.x>2.035)
  await go('ArrowLeft',()=>walkTest.p.yaw>.498)
  await page.waitForTimeout(1106)
  await capture('bar')
  await go('ArrowLeft',()=>walkTest.p.yaw>=1.006)
  await page.waitForTimeout(753)
  await capture('both')
  const {rows,hits,focus}=await page.evaluate(()=>{clearInterval(pickLevel);recordMix.stop();return {rows:meterData,hits,focus:focusDrop}})
  const peak=(stage,channel)=>Math.max(...rows.filter(q=>q.t<stage.t&&q.t>stage.t-.64).map(q=>q[channel]))
  const levels=stages.map(s=>Object.fromEntries(['clothL','clothR','street','drain','out'].map(k=>[k,peak(s,k)])))
  const rms=hits.filter(e=>e.i===focus&&e.level>.2).map(e=>Math.max(...rows.filter(q=>q.t>=e.scheduled&&q.t<e.scheduled+.095).map(q=>q.focus)))
  const delay=hits.map(e=>e.age).sort((a,b)=>a-b)
  const data={stages,levels,hits,focus,rms,errors,maxDelay:delay.at(-1),median:delay[delay.length>>1]}
  console.log({stages:stages.map(s=>[s.name,s.rain,s.cutoff,s.travel,s.steps,s.age]),levels:[levels[1],levels[5],levels[6]],hits:hits.length,max:data.maxDelay,median:data.median,rms})
  await writeFile(folder+'/summary.json',JSON.stringify(data,null,2))
  await writeFile(folder+'/meters.json',JSON.stringify(rows))
  await writeFile('sound/'+name+'.webm',Buffer.from(await page.evaluate(()=>recorded),'base64'))
  execFileSync('ffmpeg',['-v','error','-i','sound/'+name+'.webm','-b:a','160k','sound/'+name+'.mp3'])
  assert.deepEqual(errors,[])
  assert(stages[1].cutoff<3600&&stages[5].cutoff>14500&&stages[6].cutoff<3600)
  assert(levels[1].clothL>.001&&levels[1].clothR<.00001&&levels[6].clothR>.001&&levels[6].clothL<.00001)
  assert(levels[5].clothL<.0001&&levels[5].clothR<.0001)
  assert(hits.length>=10&&hits.every(h=>h.error<.00001)&&rms.filter(x=>x>.0003).length>1)
}finally{await close()}
