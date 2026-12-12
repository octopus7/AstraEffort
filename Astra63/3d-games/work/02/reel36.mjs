// node reel36.mjs 1 preview 0,15,45,75,110,149
// node reel36.mjs 1 render  (use 2 or 3 for the other camera paths)
// Capture a fixed 30 Hz stream directly from Chrome. No on-disk frame
// sequence and no changes to the files shipped to players.
import {open,pub} from './browser.mjs'
import {build} from 'esbuild'
import {gameShaders} from './shaders.mjs'
import {readFileSync,writeFileSync,mkdirSync,renameSync,existsSync,statSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {spawn,execFileSync} from 'node:child_process'
import {once} from 'node:events'
import {dirname,resolve} from 'node:path'
import assert from 'node:assert/strict'
const [key,mode='preview',pick='0,37,75,112,149']=process.argv.slice(2)
const take=Number(key),render=mode==='render',count=150,frames=new Set(pick.split(',').map(Number))
assert([1,2,3].includes(take))
const width=render?1920:768,height=width*9/16
const dir=resolve('.cache/promo')
mkdirSync(dir,{recursive:true})
const target=dir+'/shot'+key
const tmp=dir+'/.take-'+key+'-'+Date.now()+'.mp4'
if(render)assert(!existsSync(target+'.mp4')&&!existsSync(target+'.json'))
const hash=b=>createHash('sha256').update(b).digest('hex')
const next="return {start,stop,destroy,status,advance(shot,f,active){\n    filmFrame=f;take=shot;recording=active\n    const action=inputs(shot,f)\n    keys.clear()\n    if(action.x)keys.add(action.x>0?'KeyD':'KeyA')\n    if(action.z)keys.add(action.z>0?'KeyS':'KeyW')\n    if(action.fire)keys.add('KeyF')\n    if(action.dash)pressed.add('Space')\n    if(action.pulse)pressed.add('KeyE')\n    loop(last+1000/30)\n    const queen=run.enemies.find(e=>e.kind==='q')\n    return {t:run.time,wave:run.wave,x:p.x,hp:p.hp,ammo:p.ammo,n:run.enemies.length,kills:run.kills,ring:run.strikes[0]?.t,queen:queen?.hp,charge:queen?.warn,orbs:run.orbs.length}\n  }}"
function change(source,start,end,replacement){
  const a=source.indexOf(start),b=source.indexOf(end,a+start.length)
  assert(a>=0&&b>a,'missing anchor '+start)
  return source.slice(0,a)+replacement+source.slice(b)
}
function cameraHook(s){
  const header="import {inputs,reframe} from '../reel-rig.mjs'\n"
  s=s.replace('let renderer','let renderer,filmFrame=-1,take=0,recording=false')
     .replace('frameCamera(camera,run,dt,kick)',"frameCamera(camera,run,dt,kick)\n    reframe(camera,run,filmFrame,take,dt,kick)\n    scale=height/(2*Math.tan(camera.fov*Math.PI/360))")
     .replace('renderer.render(scene,camera)','if(!recording)return\n    renderer.render(scene,camera)')
     .replaceAll('frame=requestAnimationFrame(loop)','frame=0')
     .replace('return {start,stop,destroy,status}',next)
  assert(s.includes('advance(shot')&&!s.includes('requestAnimationFrame(loop)'))
  return header+s
}
function fxOnly(s){
  // Keep the production bolt/trail and spark passes. Omit target markers,
  // text, reticle and contact crosses, which would be on the game's HUD.
  s=change(s,'  const marks=','  let bracket','')
  s=change(s,'  if(bracket)brackets','  const awards=','')
  s=change(s,'    if(remain>.16)','    const q=1-delay','')
  s=s.replace('if(eta<.62)brackets(s,r,eta)','')
  return s.slice(0,s.indexOf('  // A confirmed shot'))+'\n  c.globalAlpha=1\n}'
}
const hook={name:'reel',setup(b){
  b.onLoad({filter:/[\\/]src[\\/](game|hud)\.js$/},({path})=>{
    const s=readFileSync(path,'utf8')
    return {contents:path.endsWith('game.js')?cameraHook(s):fxOnly(s),resolveDir:dirname(path),loader:'js'}
  })
}}
const bundle=(await build({entryPoints:['src/game.js'],write:false,bundle:true,minify:true,charset:'utf8',target:'es2020',format:'iife',plugins:[hook,gameShaders]})).outputFiles[0].contents
const {page,browser,errors,close}=await open({width,height})
const info={take,width,height,count,fps:30,browser:browser.version(),publicHash:hash(readFileSync(pub+'/game.js')),testHash:hash(bundle),events:[],keys:[],errors}
let encoder,exit,diagnostics=''
const begin=Date.now()
try{
  await page.route('**/game.js',r=>r.fulfill({body:Buffer.from(bundle),contentType:'text/javascript'}))
  await page.reload()
  await page.waitForFunction(()=>typeof window.Xeno==='function')
  info.start=await page.evaluate(shot=>{
    let seed=173952+shot*4711
    Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
    const gameLayer=document.querySelector('#world'),fxLayer=document.querySelector('#overlay')
    document.body.className='playing'
    const buffer=document.createElement('canvas')
    const context=buffer.getContext('2d',{alpha:false,willReadFrequently:true})
    let sounds=[],failure
    const game=window.Xeno({level:[0,2,3][shot-1],touch:false,audio:t=>sounds.push(t),done:()=>{failure='Mission ended'},halt:()=>{},failed:e=>{failure=String(e)}})
    game.start()
    buffer.width=gameLayer.width;buffer.height=gameLayer.height
    let data
    if(shot===3){
      for(let i=0;i<660;i++){
        data=game.advance(shot,-1,false)
        if(data.wave===1)break
      }
      if(data.wave!==1)throw Error('Queen never arrived')
    }
    for(let i=[50,15,24][shot-1];i>0;i--)data=game.advance(shot,-i,false)
    sounds=[]
    window.recordFrame=(f,active,lossless)=>{
      const row=game.advance(shot,f,active)
      if(failure)throw Error(failure)
      row.sounds=sounds.splice(0)
      if(active){
        context.drawImage(gameLayer,0,0)
        context.drawImage(fxLayer,0,0)
        row.data=(lossless?buffer.toDataURL('image/png'):buffer.toDataURL('image/jpeg',.89)).split(',')[1]
      }
      return row
    }
    return {...data,w:buffer.width,h:buffer.height}
  },take)
  assert.equal(info.start.w,width);assert.equal(info.start.h,height)
  console.log('start',JSON.stringify(info.start))
  if(render){
    encoder=spawn('ffmpeg',['-nostdin','-hide_banner','-loglevel','error','-f','image2pipe','-framerate','30','-vcodec','png','-i','pipe:0',
      '-vf','scale=out_color_matrix=bt709:out_range=tv','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709',
      '-an','-c:v','libx264','-crf','14','-threads','4','-preset','fast','-pix_fmt','yuv420p','-movflags','+faststart','-n',tmp],
      {windowsHide:true,stdio:['pipe','ignore','pipe']})
    encoder.stderr.on('data',b=>diagnostics+=b)
    exit=once(encoder,'close')
    encoder.stdin.on('error',e=>diagnostics+=e)
  }
  for(let f=0;f<count;f++){
    const row=await page.evaluate(v=>window.recordFrame(...v),[f,render||frames.has(f),render])
    const {data,sounds,...sample}=row
    assert(Math.abs(sample.t-info.start.t-(f+1)/30)<.001)
    if(f%5===0||f===count-1)info.keys.push({f,...sample})
    for(const type of sounds)info.events.push({f,type})
    if(render){
      const packet=Buffer.from(data,'base64')
      assert.equal(packet.readUInt32BE(0),0x89504e47)
      if(!encoder.stdin.write(packet))await once(encoder.stdin,'drain')
      if(f%30===29)console.log(take,f+1,'frames',((Date.now()-begin)/1000).toFixed(1)+'s')
    }else if(data){console.log('frame '+f+' '+JSON.stringify(sample));console.log('jpeg='+data)}
  }
  console.log('events',info.events.map(o=>o.f+':'+o.type).join(' '))
  assert.deepEqual(errors,[])
  if(render){
    encoder.stdin.end()
    assert.equal((await exit)[0],0,diagnostics)
    const probe=JSON.parse(execFileSync('ffprobe',['-v','error','-count_frames','-show_entries','stream=codec_name,codec_type,width,height,pix_fmt,duration,nb_read_frames,r_frame_rate,avg_frame_rate','-of','json',tmp],{windowsHide:true}))
    assert.equal(probe.streams.length,1)
    const stream=info.stream=probe.streams[0]
    assert.equal(stream.codec_name,'h264');assert.equal(stream.pix_fmt,'yuv420p')
    assert.equal(stream.width,width);assert.equal(stream.height,height)
    assert.equal(+stream.nb_read_frames,count);assert.equal(+stream.duration,count/30)
    assert.equal(stream.avg_frame_rate,'30/1');assert.equal(stream.r_frame_rate,'30/1')
    info.bytes=statSync(tmp).size
    info.sha256=hash(readFileSync(tmp))
    info.elapsed=(Date.now()-begin)/1000
    assert(!existsSync(target+'.mp4'))
    renameSync(tmp,target+'.mp4')
    writeFileSync(target+'.json',JSON.stringify(info,null,2)+'\n',{flag:'wx'})
    console.log(target+'.mp4',stream,info.bytes)
  }
}finally{
  if(encoder&&!encoder.stdin.writableEnded)encoder.stdin.end()
  await close()
}
