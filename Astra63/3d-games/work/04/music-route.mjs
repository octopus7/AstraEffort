// Enter through Resume walk, then cross both banks of music boxes with the A key.
import {openGame} from './browser.mjs'
import {writeFile,mkdir} from 'node:fs/promises'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const name=process.argv[2]||'chimeWalk031'
const save=process.argv.includes('--save'),folder='survey/'+name
const {page,errors,close}=await openGame(false,{preview:process.argv.includes('--preview'),
  setup:page=>page.addInitScript(p=>localStorage.setItem('astra:neon-walk:1:spot',JSON.stringify(p)),[29.16,-26.5,Math.PI/2,.109,false])})
try{
  assert.equal(await page.locator('#start').textContent(),'Resume walk')
  await page.click('#start')
  await page.waitForFunction(()=>walkTest.audio.ctx?.state==='running')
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
    const boxes=a.zones.filter(v=>v.type==='porthole')
    for(const b of boxes)observe('p'+b.id,b.pan)
    for(const type of ['surf','wheel'])observe(type,...a.zones.filter(v=>v.type===type).map(v=>v.pan))
    observe('boxes',...boxes.map(b=>b.pan))
    observe('out',a.master)
    let rows=window.meterData=[],v=new Float32Array(2048)
    window.pickLevel=setInterval(()=>{
      const sample={t:c.currentTime,z:walkTest.p.z,pan:boxes.map(b=>b.pan.pan.value)}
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
  await page.waitForTimeout(501)
  await page.keyboard.down('a')
  await page.waitForFunction(()=>walkTest.p.z>16.82,null,{timeout:34000})
  await page.keyboard.up('a')
  await page.waitForTimeout(900)
  const {rows,notes,p,travel,steps}=await page.evaluate(()=>{
    clearInterval(pickLevel)
    recordMix.stop()
    const {audio,p,travel}=walkTest
    return {rows:meterData,p,travel,steps:audio.count,
      notes:audio.zones.filter(v=>v.type==='porthole').map(({id,z,struck,serial},index)=>({id,z,struck,serial,index})).sort((b,c)=>b.struck-c.struck)}
  })
  for(const n of notes){
    const k='p'+n.id,b=rows.filter(r=>r[k]>.00025),pan=b.map(r=>r.pan[n.index])
    n.peakRMS=Math.max(0,...b.map(r=>r[k]))
    n.attackZ=rows.find(r=>r.t>=n.struck)?.z
    n.panRange=[Math.min(...pan),Math.max(...pan)]
    delete n.index
  }
  const peak=(k,b=rows)=>Math.max(...b.map(r=>r[k]))
  const gap=rows.filter(r=>Math.abs(r.z+4)<1)
  const data={p,travel,steps,notes,errors,peak:peak('peak'),boxes:peak('boxes'),surf:peak('surf'),wheel:peak('wheel'),
    atWheel:{samples:gap.length,boxes:peak('boxes',gap),wheel:peak('wheel',gap)},duration:rows.at(-1).t-rows[0].t}
  console.log(JSON.stringify(data))
  assert.deepEqual(errors,[])
  assert(data.travel>43&&data.steps>=38&&Math.abs(p.x-29.16)<.01)
  assert.deepEqual(notes.map(n=>n.id),[6,5,4,3,2,1,0,13,12,11,10,9,8,7])
  assert(notes.every(n=>n.serial===1&&n.peakRMS>.001&&n.panRange[0]<-.14))
  assert(notes.filter(n=>n.panRange[1]>.06).length>=8)
  assert(data.peak<.92&&data.surf>.0005&&data.wheel>.0003&&data.atWheel.boxes<.0001&&gap.length>=20)
  if(save){
    await mkdir(folder)
    const put=(file,content)=>writeFile(folder+'/'+file,content,{flag:'wx'})
    await put('summary.json',JSON.stringify(data,null,2))
    const webm=Buffer.from(await page.evaluate(()=>recorded),'base64')
    execFileSync('ffmpeg',['-n','-v','error','-i','pipe:0','-b:a','160k','sound/'+name+'.mp3'],{input:webm})
  }
}finally{await close()}
