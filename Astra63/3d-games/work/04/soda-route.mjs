// Walk directly from spawn to the red and white dispensers, capturing both sound sources.
import {openGame} from './browser.mjs'
import {writeFile,mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const name=process.argv[2]||'soda019',folder='survey/'+name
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
    const {p,travel,audio,soda}=walkTest
    return {p,travel,t:audio.ctx.currentTime,steps:audio.count,kind:soda.order?.kind,age:soda.age,show:soda.show,count:soda.count,
      label:document.querySelector('#sit span').textContent,
      fans:machines.map(k=>({level:k.level,pan:k.pan.pan.value,hz:k.loops?.slice(1).map(o=>o.frequency.value)}))}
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
    const list=window.machines=a.zones.filter(z=>z.type==='vending'&&z.x>2&&z.x<3&&z.z>5&&z.z<13).sort((a,b)=>b.z-a.z)
    list.forEach((k,i)=>observe(i,k.pan))
    observe('out',a.master)
    const hand=c.createAnalyser()
    hand.fftSize=2048;meters.hand=hand
    const pan=a.pan.bind(a)
    a.pan=(out,side)=>{
      const p=pan(out,side)
      if(out===a.locals&&side===.32)p.connect(hand)
      return p
    }
    const v=new Float32Array(2048),rows=window.rows=[]
    window.poll=setInterval(()=>{
      let row={t:c.currentTime,z:walkTest.p.z,age:walkTest.soda.age,count:walkTest.soda.count}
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
  const phase=t=>page.waitForFunction(t=>walkTest.soda.age>=t&&walkTest.soda.age<5,t,{timeout:6100})
  await go('w',()=>walkTest.p.z<12.63)
  await go('ArrowRight',()=>walkTest.p.yaw<-1.555)
  await go('w',()=>walkTest.p.x>1.032)
  await go('ArrowUp',()=>walkTest.p.pitch>.111)
  await page.waitForTimeout(586)
  await at('choose')
  await page.keyboard.press('e')
  await go('ArrowDown',()=>walkTest.p.pitch<-.666)
  await phase(.704)
  await at('tray')
  await go('ArrowUp',()=>walkTest.p.pitch>=-.191)
  await phase(2.13)
  await at('cola')
  await phase(3.969)
  await go('a',()=>walkTest.p.z<5.638)
  await go('ArrowUp',()=>walkTest.p.pitch>=-.071)
  await page.waitForTimeout(470)
  await at('white')
  await page.keyboard.press('e')
  await phase(2.131)
  await at('second')
  await phase(3.975)
  await at('done')
  const rows=await page.evaluate(()=>{clearInterval(poll);recordMix.stop();return window.rows})
  const peak=Math.max(...rows.map(r=>r.peak))
  const rms=[0,1].map(i=>{
    const group=rows.filter(r=>r.count===i+1)
    const level=(idx,a,b)=>Math.max(...group.filter(r=>r.age>a&&r.age<b).map(r=>r[idx]))
    return {motor:level(i,.26,.87),other:level(1-i,.26,.87),opening:level('hand',1.84,2.27)}
  })
  console.log(stages.map(s=>[s.name,s.t,s.p.z,s.label,s.kind,s.travel,s.steps,s.fans.map(k=>k.hz)]),rms,peak)
  await writeFile(folder+'/summary.json',JSON.stringify({stages,rms,peak,errors},null,2))
  await writeFile(folder+'/meters.json',JSON.stringify(rows))
  await writeFile('sound/'+name+'.webm',Buffer.from(await page.evaluate(()=>recorded),'base64'))
  execFileSync('ffmpeg',['-v','error','-i','sound/'+name+'.webm','-b:a','160k','sound/'+name+'.mp3'])
  assert.deepEqual(errors,[])
  assert(stages[2].kind===0&&stages[2].show&&stages[4].show&&stages[4].count===2&&!stages[5].show)
  assert(rms.every(s=>s.motor>.001&&s.other<.0001&&s.opening>.0002)&&peak<.95)
}finally{await close()}
