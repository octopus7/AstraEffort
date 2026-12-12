// Replay with real key events in an isolated Chrome profile. Only the
// browser clock is stepped. Public gameplay, camera and shaders run as shipped.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {once} from 'node:events'
import {execFileSync,spawn} from 'node:child_process'
import {readFile,writeFile,mkdir,rename,stat} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {chromium} from 'playwright-core'
import {server,root} from './server.mjs'
import {unpack} from './src/save.js'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const shot=Number(process.argv[2]),preview=process.argv.includes('--preview'),sound=process.argv.includes('--audio')
assert.ok([1,2,3].includes(shot)&&!(preview&&sound),'node promo.mjs 1|2|3 [--preview|--audio]')
const dir='.cache/promo/',base=dir+'shot'+shot,fps=30,frames=[0,138,144,168][shot]
const width=preview||sound?960:1920,height=width*9/16
const file=base+'.part.mp4',dest=base+'.mp4'
const sha=buf=>createHash('sha256').update(buf).digest('hex')
const report={shot,preview,width,height,frames,fps,game:sha(await readFile(new URL('game.js',root))),events:[],errors:[]}
await mkdir(dir,{recursive:true})
const web=server().listen(0,'127.0.0.1')
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--mute-audio']})
let encoder,finished
try{
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1})
  const url='http://127.0.0.1:'+web.address().port+'/games/03/'
  const key='astra-arcade.skybound.03.v1'
  page.on('pageerror',e=>report.errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())})
  page.on('request',r=>{if(!r.url().startsWith(url))report.errors.push(r.url())})
  const proof=async name=>JSON.parse(await readFile('evidence/033/'+name+'.json','utf8'))
  const files=(await proof('escort')).blue
  // Reuse the blue turtle checkpoint. For the last shot combine the saved
  // five friends with the earned eight-ring palette in the temporary profile.
  if(shot===3)files[0][9]=(await proof('trips')).earned[9]
  const slot=shot===2?1:0
  if(shot!==1){
    const s=unpack(JSON.stringify(files[slot]))
    if(shot===2)assert.equal(s.shells,1)
    else assert.equal(s.rings.size,8)
    report.seed=files[slot]
  }
  await page.addInitScript(({key,files,slot,fps,sound,frames})=>{
    // Schedule the original game's oscillator graph on the same frame clock.
    // Let setup notes decay before frame 0 and keep natural tails after the cut.
    let frame=null
    if(sound){
      const rate=48000,offset=rate*5
      const context=new OfflineAudioContext(1,offset+(frames+45)*rate/fps,rate)
      window.AudioContext=function(){
        return new Proxy(context,{get(target,key){
          if(key==='state')return 'running'
          if(key==='currentTime')return frame==null?0:5+frame/fps
          const val=target[key]
          return typeof val==='function'?val.bind(target):val
        }})
      }
      window.begin=()=>{frame=0}
      window.track=async()=>{
        const buffer=await context.startRendering(),values=buffer.getChannelData(0).subarray(offset)
        const pcm=new Int16Array(values.length)
        let peak=0,sum=0
        for(let i=0;i<values.length;i++){
          peak=Math.max(peak,Math.abs(values[i]));sum+=values[i]**2
          pcm[i]=Math.round(values[i]*32767)
        }
        return {peak,rms:Math.sqrt(sum/values.length),data:new Uint8Array(pcm.buffer).toBase64()}
      }
    }
    if(files){
      localStorage.setItem(key,JSON.stringify(files[0]))
      localStorage.setItem(key+'.blue',JSON.stringify(files[1]))
      localStorage.setItem(key+'.cape',String(slot))
    }
    let queue=[],step=0
    window.requestAnimationFrame=f=>queue.push(f)
    window.simulate=(count,read)=>{
      while(count--){
        const list=queue;queue=[]
        const now=1000+(step++)*1000/fps
        for(const f of list)f(now)
        if(frame!=null)frame++
        if(!queue.length)throw Error('Game stopped rendering')
      }
      const label=s=>document.querySelector(s)?.textContent.trim()
      const canvas=document.querySelector('#scene')
      if(read&&(canvas.width!==innerWidth||canvas.height!==innerHeight))throw Error('Unexpected render size')
      return {flying:!!document.querySelector('#quest.flying'),quest:label('#quest'),title:label('#watch h2'),
        button:label('#sing span'),score:label('#watch header span'),goal:label('#steer'),event:label('#event'),
        data:read?canvas.toDataURL('image/png').split(',')[1]:null}
    }
  },{key,files:shot===1?null:files,slot,fps,sound,frames})
  await page.goto(url)
  const tick=(n=1,read=false)=>page.evaluate(({n,read})=>window.simulate(n,read),{n,read})
  const press=k=>page.keyboard.press(k),down=k=>page.keyboard.down(k),up=k=>page.keyboard.up(k)
  let state=await tick()
  await press('Enter')
  if(shot===1){
    await tick(1);await down('w')
    state=await tick(16)
    assert.ok(!state.flying)
  }else{
    await tick(8);await press('v');state=await tick(3)
    if(shot===2){
      assert.equal(state.button,'Fly to Pebble')
      await press('Space');await tick(135);await press('Enter')
      state=await tick(9)
      assert.equal(state.title,'Turtle Trail')
      assert.match(state.score,/1 \/ 4/)
      await down('Space')
      for(let i=0;i<42&&state.button!=='Release!';i++)state=await tick()
      state=await tick(6)
      assert.equal(state.button,'Release!')
      await up('Space');state=await tick(31)
      assert.match(state.score,/2 \/ 4/)
    }else{
      assert.match(state.score,/5 . 5/)
      for(let i=0;i<4;i++){await press('ArrowLeft');state=await tick()}
      assert.equal(state.button,'Fly to Pip')
    }
  }
  const samples=new Set([0,Math.floor(frames/4),Math.floor(frames/2),Math.floor(frames*3/4),frames-1])
  if(sound)await page.evaluate(()=>window.begin())
  else if(!preview){
    encoder=spawn('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate','30','-vcodec','png','-i','pipe:0','-an','-c:v','libx264','-threads','3','-preset','veryfast','-crf','14','-pix_fmt','yuv420p','-r','30','-movflags','+faststart',file],{windowsHide:true,stdio:['pipe','ignore','inherit']})
    finished=once(encoder,'close')
    encoder.stdin.on('error',err=>report.errors.push(err.message))
  }
  let launch=-999,land=-1,release=-1,charge=3,landing=0,ring=false
  const hashes=new Set()
  for(let i=0;i<frames;i++){
    const mark=event=>report.events.push({frame:i,seconds:+(i/fps).toFixed(3),event})
    if(shot===1){
      if(i===launch+6){await press('Space');mark('Whale Song')}
      if(i===launch+49){await down('a');mark('bank left')}
      if(i===launch+56)await up('a')
    }else if(shot===2){
      if(i===charge){await down('Space');mark('aim')}
      if(state.button==='Release!'&&release<0)release=i+6
      if(i===release){
        assert.equal(state.button,'Release!');await up('Space')
        mark('jump');charge=landing?Infinity:i+32
      }
    }else{
      if(i===18){await press('Space');mark('skyship departs')}
      if(i===68){assert.equal(state.button,'Fly together');await press('Space');mark('Fly together')}
    }
    const read=!sound&&(!preview||samples.has(i))
    state=await tick(1,read)
    if(shot===1){
      if(state.flying&&launch<0){launch=i;await up('w');mark('launch')}
      if(i===launch+7)assert.equal(state.quest,'Whale Song')
      if(!ring&&/Wind Ring/.test(state.event)){mark('ring');ring=true}
      if(launch>=0&&!state.flying&&land<0){land=i;mark('Sunwell landing')}
    }
    if(shot===2&&release>=0&&i===release+25){
      if(landing===0)assert.match(state.score,/3 \/ 4/)
      else assert.equal(state.title,'Home at last!')
      landing++;release=-1;mark(landing===1?'third shell':'reunion')
    }
    if(shot===3&&i===70)assert.match(state.goal,/Together.*Pip/)
    if(read){
      const buf=Buffer.from(state.data,'base64')
      assert.ok(buf.length>25000,'empty canvas')
      assert.equal(buf.readUInt32BE(16),width)
      hashes.add(sha(buf))
      if(preview)await writeFile(base+'-sample-'+i+'.png',buf)
      else if(!encoder.stdin.write(buf))await once(encoder.stdin,'drain')
    }
    if(!preview&&!sound&&i%30===0)console.log('shot',shot,'frame',i)
  }
  if(shot===1)assert.ok(launch>0&&land>launch+90&&ring,JSON.stringify(report.events))
  if(shot===2)assert.equal(landing,2)
  if(shot===3)assert.equal(await page.locator('#watch.sailing').count(),1)
  report.webGL=await page.evaluate(()=>document.querySelector('#scene').getContext('webgl2').getError())
  report.chrome=browser.version()
  assert.equal(report.webGL,0)
  assert.deepEqual(report.errors,[])
  assert.equal(hashes.size,sound?0:preview?samples.size:frames)
  report.unique=hashes.size
  if(sound){
    const video=JSON.parse(await readFile(base+'.json','utf8'))
    assert.deepEqual(report.events,video.events)
    const {peak,rms,data}=await page.evaluate(()=>window.track())
    const input=Buffer.from(data,'base64')
    assert.ok(peak>.03&&peak<1&&rms>.001)
    assert.equal(input.length,(frames+45)*3200)
    execFileSync('ffmpeg',['-loglevel','error','-y','-f','s16le','-ar','48000','-ac','1','-i','pipe:0','-c:a','pcm_s16le',base+'.wav'],{windowsHide:true,input})
    const recorded={game:report.game,shot,events:report.events,source:'Skybound Web Audio, browser offline render',sampleRate:48000,channels:1,tail:1.5,seconds:input.length/96000,peak,rms,errors:report.errors}
    await writeFile(base+'-sfx.json',JSON.stringify(recorded,null,2)+'\n')
    console.log(recorded)
  }else if(!preview){
    encoder.stdin.end()
    assert.equal((await finished)[0],0)
    const probe=JSON.parse(execFileSync('ffprobe',['-v','error','-count_frames','-show_entries','stream=codec_name,width,height,pix_fmt,r_frame_rate,avg_frame_rate,duration,nb_read_frames,nb_frames','-of','json',file],{windowsHide:true}))
    assert.equal(probe.streams.length,1)
    const v=report.media=probe.streams[0]
    assert.deepEqual([v.codec_name,v.width,v.height,v.pix_fmt,v.r_frame_rate,v.avg_frame_rate,+v.nb_read_frames,+v.nb_frames],['h264',width,height,'yuv420p','30/1','30/1',frames,frames])
    assert.ok(Math.abs(+v.duration-frames/fps)<.0001)
    report.bytes=(await stat(file)).size
    report.sha256=sha(await readFile(file))
    await rename(file,dest)
    await writeFile(base+'.json',JSON.stringify(report,null,2)+'\n')
    execFileSync('ffmpeg',['-loglevel','error','-y','-i',dest,'-vf',"select='eq(n,0)+eq(n,"+Math.floor(frames/2)+")+eq(n,"+(frames-1)+")',scale=640:360,tile=1x3",'-frames:v','1',base+'-check.png'],{windowsHide:true})
  }
  console.log('shot',shot,report.events,report.media||'sampled')
}finally{
  if(encoder&&!encoder.stdin.writableEnded)encoder.stdin.end()
  await browser.close();web.close()
}
