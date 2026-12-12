// Keyboard only. Record the unmodified stereo master plus a separate meter on the wet toe release.

import {surfaceAt} from './street.js'
import {openGame} from './browser.mjs'
import {writeFile,mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const name=process.argv[2]||'steps022',folder='survey/'+name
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

    observe('out',a.master)
    observe('shoes',a.left,a.right)
    observe('wet')
    const step=a.step.bind(a),play=a.play.bind(a)
    window.strides=[]
    let release
    a.play=(out,buffer,t,v,...args)=>{
      if(a.beads&&buffer===a.beads){
        release=v
        out=a.gain(out,1)
        out.connect(meters.wet)
      }
      return play(out,buffer,t,v,...args)
    }
    a.step=(x,z,d,time)=>{
      release=0
      step(x,z,d,time)
      strides.push({x,z,n:a.count,t:c.currentTime,time,d,s:a.surface,release,film:a.film,spray:a.spray,feet:a.soles.slice()})
    }
    const v=new Float32Array(2048),rows=window.rows=[]
    window.poll=setInterval(()=>{
      const {x,z}=walkTest.p
      let row={t:c.currentTime,x,z,steps:a.count,s:a.surface,muted:a.muted}
      for(let [name,an] of Object.entries(meters)){
        an.getFloatTimeDomainData(v)
        let ss=0,peak=0
        for(const x of v){ss+=x*x;peak=Math.max(peak,Math.abs(x))}
        row[name]=Math.sqrt(ss/2048)
        if(name==='out')row.peak=peak
      }
      rows.push(row)
    },14)
    rec.start()
  })
  await page.keyboard.press('c')
  await go('ArrowDown',()=>walkTest.p.pitch< -1.077)
  await page.keyboard.down('s')
  await page.waitForFunction(()=>walkTest.audio.count>=5)
  await page.waitForTimeout(41)
  await at('drops')
  await page.waitForFunction(()=>walkTest.travel>5.433)
  await page.keyboard.up('s')
  await go('ArrowUp',()=>walkTest.p.pitch>=-.333)
  await at('lane')
  await page.waitForTimeout(710)
  await at('rest')
  await go('s',()=>walkTest.p.z>=25.359)
  await page.keyboard.press('c')
  await page.waitForTimeout(630)
  await go('w',()=>walkTest.p.z<12)
  await go('ArrowUp',()=>walkTest.p.pitch>.034)
  await at('front')
  await page.waitForTimeout(490)
  await page.keyboard.press('m')
  await page.waitForTimeout(576)
  await page.keyboard.press('m')
  await page.waitForTimeout(538)
  const {rows,steps}=await page.evaluate(()=>{
    clearInterval(poll);recordMix.stop()
    return {rows:window.rows,steps:strides}
  })
  const peak=Math.max(...rows.map(r=>r.peak)),mute=rows.findLast(r=>r.muted)?.out,unmute=rows.at(-1)?.out
  for(let s of steps){
    const selected=rows.filter(r=>r.t>s.t&&r.t<s.t+.418)
    s.shoeRms=Math.max(...selected.map(r=>r.shoes))
    s.beadsRms=Math.max(...selected.map(r=>r.wet))
  }
  const route=steps.slice(0,17),summary=route.map(s=>[s.n,s.s,+s.film.toFixed(3),+s.release.toFixed(3),+s.beadsRms.toFixed(5)])
  console.log(stages.map(q=>[q.name,q.p.x,q.p.z,q.travel,q.t,q.steps]),summary,{mute,unmute,peak})
  await writeFile(folder+'/summary.json',JSON.stringify({stages,steps,mute,unmute,peak,errors},null,2))
  await writeFile(folder+'/meters.json',JSON.stringify(rows))
  await writeFile('sound/'+name+'.webm',Buffer.from(await page.evaluate(()=>recorded),'base64'))
  execFileSync('ffmpeg',['-v','error','-i','sound/'+name+'.webm','-b:a','160k','sound/'+name+'.mp3'])
  for(let s of steps){
    assert.equal(s.s,surfaceAt(s.x,s.z))
    assert(s.spray>=0&&s.spray<=1&&s.film>=0&&s.film<=1)
    if(s.s==='puddle')assert(s.spray>.41&&s.film===0&&s.beadsRms>.0001)
    if(s.n>2&&s.s!=='puddle'){
      const prev=steps[s.n-3],amount=prev.feet[s.n%2]*Math.exp((prev.time-s.time)*.097)
      assert(Math.abs(s.film-(amount<.085?0:amount))<1e-6)
    }
  }
  assert(route[1].spray>0&&route[2].film===0)
  assert(route[5].film>route[7].film&&route[7].film>route[9].film&&route[9].film>route[11].film)
  assert(route[5].beadsRms>route[9].beadsRms&&route.at(-1).beadsRms===0)
  assert(steps.some(s=>s.s==='iron')&&steps.some(s=>s.d<.1&&s.s==='puddle'))
  assert(mute<.00001&&unmute>.0001&&peak<.95)
  assert.deepEqual(errors,[])
}finally{await close()}
