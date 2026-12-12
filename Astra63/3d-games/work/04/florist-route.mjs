// Walk from the entry past the speakers to the florist. Only genuine key input moves the camera.
import {openGame} from './browser.mjs'
import {writeFile,mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const name=process.argv[2]||'rain024',folder='survey/'+name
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


    const shop=a.zones.find(k=>k.type==='music'&&k.x===-7&&k.z<0)
    const west=type=>a.zones.find(k=>k.type===type&&k.x< -11&&k.x> -14&&k.z< -6&&k.z> -8)
    const chime=west("chimes"),leaf=west("leaf")
    console.log(chime.x,leaf?.x)
    if(leaf)observe('leaf',leaf.pan)
    observe('bell',chime.pan)
    observe('out',a.master)
    observe('rain',a.rain)
    observe('music',shop.pan)
    if(shop.second)observe('second',shop.second.pan)
    const v=new Float32Array(2048),rows=window.rows=[]
    window.poll=setInterval(()=>{
      const {p,travel}=walkTest
      const row={t:c.currentTime,x:p.x,z:p.z,yaw:p.yaw,travel,steps:a.count,struck:leaf?.struck,serial:leaf?.serial,pan:leaf?.pan.pan.value,az:chime.pan.pan.value,hz:shop.lp.frequency.value,
        left:shop.level,behind:!!shop.blocked,right:shop.second?.level,panR:shop.second?.pan.pan.value,hzR:shop.second?.lp.frequency.value,behindR:shop.second?.blocked,chime:chime.serial}
      for(let [name,an] of Object.entries(meters)){
        an.getFloatTimeDomainData(v)
        let ss=0,peak=0
        for(const x of v){ss+=x*x;peak=Math.max(peak,Math.abs(x))}
        row[name]=Math.sqrt(ss/2048)
        if(name==='out')row.peak=peak
      }
      rows.push(row)
    },26)
    rec.start()
  })
  await go('w',()=>walkTest.p.z< -3.827)
  await at('corner')
  await go('a',()=>walkTest.p.x< -6.631)
  await at('records')
  await go('a',()=>walkTest.p.x< -13.176)
  await go('w',()=>walkTest.p.z< -4.193)
  await go('ArrowDown',()=>walkTest.p.pitch< -.034)
  await at('window')
  await go('w',()=>walkTest.p.z< -5.39)
  await at('close')
  await go('d',()=>walkTest.p.x> -12.142)
  await go('ArrowDown',()=>walkTest.p.pitch< -.378)
  await at('leaf')
  await page.waitForTimeout(3445)
  await at('leaf2')
  await go('s',()=>walkTest.p.z> -3.995)
  await go('ArrowUp',()=>walkTest.p.pitch> -.095)
  await go('a',()=>walkTest.p.x< -16.015)
  await at('door')
  await go('a',()=>walkTest.p.x< -18.397)
  await at('away')
  const {rows}=await page.evaluate(()=>{
    clearInterval(poll);recordMix.stop()
    return {rows:window.rows}
  })
  const peak=Math.max(...rows.map(r=>r.peak))
  const checks=stages.map(k=>{
    const v=rows.filter(s=>s.t>=k.t-.39&&s.t<=k.t)
    const level=m=>Math.sqrt(v.reduce((a,r)=>a+(r[m]||0)**2,0)/v.length)
    const {pan,panR,left,right,behind,hz,az,serial,chime}=v.at(-1)
    return {name:k.name,travel:k.travel,steps:k.steps,t:k.t,pan,panR,left,right,behind,hz,az,serial,chime,leaf:level('leaf'),bell:level('bell'),music:level('music'),second:level('second'),rain:level('rain')}
  })
  console.log(checks.map(k=>[k.name,k.t,k.behind,k.hz.toFixed(1),k.music.toFixed(5),k.second.toFixed(5),k.pan?.toFixed(3),k.bell.toFixed(5),k.leaf.toFixed(5)]),stages.at(-1),peak)
  await writeFile(folder+'/summary.json',JSON.stringify({stages,checks,peak,errors},null,2))
  await writeFile(folder+'/meters.json',JSON.stringify(rows))
  await writeFile('sound/'+name+'.webm',Buffer.from(await page.evaluate(()=>recorded),'base64'))
  if(process.argv.includes('--save'))execFileSync('ffmpeg',['-v','error','-i','sound/'+name+'.webm','-b:a','160k','sound/'+name+'.mp3'])
  assert(peak<.95)
  assert.deepEqual(errors,[])
}finally{await close()}


