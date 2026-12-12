import {spawn,spawnSync,execFileSync} from 'node:child_process'
import {once} from 'node:events'
import {existsSync,writeFileSync} from 'node:fs'
import {createCanvas,ImageData,lineup,opening,title,closing,sweep,W,H,FPS} from './graphics.mjs'
import assert from 'node:assert/strict'

const games=lineup.slice(0,5)
const movie=(g,n)=>'../'+g.id+'/.cache/promo/shot'+n+'.mp4'
const target=i=>'.cache/part'+i+'.mp4'
const probe=f=>JSON.parse(execFileSync('ffprobe',['-v','error','-show_streams','-of','json',f])).streams.find(s=>s.codec_type==='video')
const stage=createCanvas(W,H),c=stage.getContext('2d')
const rate=String(FPS)
function writeStill(name){
  writeFileSync('.cache/'+name+'.jpg',stage.toBuffer('image/jpeg',93))
}
function renderPart(i){
  const out=spawn('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','rawvideo','-pixel_format','rgba','-s',W+'x'+H,
    '-framerate',rate,'-i','pipe:0','-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p',
    '-c:v','libx264','-preset','veryfast','-crf','17','-threads','6','-g','60','-maxrate','19M','-bufsize','28M',
    '-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709','-an','-video_track_timescale','30000',target(i)],
    {windowsHide:true,stdio:['pipe','ignore','inherit']})
  const status=once(out,'exit')
  return {
    async push(){
      const data=stage.data()
      if(!out.stdin.write(data))await once(out.stdin,'drain')
    },
    async close(expected){
      out.stdin.end()
      const [code]=await status
      assert.equal(code,0)
      assert.equal(Number(probe(target(i)).nb_frames),expected)
      console.log('part',i,expected,'frames')
    }
  }
}
async function* frames(game,n,from,len,center=null){
  const f=movie(game,n),info=probe(f)
  assert(info.width>=1280 && info.height>=720 && Math.abs(info.width/info.height-16/9)<.02,f)
  const [a,b]=info.avg_frame_rate.split('/')
  assert(Math.abs(a/b-FPS)<.01,'fps '+f)
  assert(+info.nb_frames>=from+len,'insufficient frames '+f+' '+info.nb_frames)
  const x=center===null?0:Math.max(0,Math.min(1344,Math.round((W*center-288)/2)*2))
  const width=center===null?W:576
  const filter='trim=start_frame='+from+':end_frame='+(from+len)+',setpts=PTS-STARTPTS,scale=1920:1080:flags=lanczos'+
    (width===W?'':',crop=576:1080:'+x+':0')+',format=rgba'
  const src=spawn('ffmpeg',['-loglevel','error','-threads','2','-i',f,'-vf',filter,'-threads','1','-f','rawvideo','-vcodec','rawvideo','pipe:1'],
    {windowsHide:true,stdio:['ignore','pipe','inherit']})
  const done=once(src,'exit')
  // ImageData copies a supplied array on construction. Fill its own backing store instead.
  const image=new ImageData(width,H),array=image.data
  const pixels=Buffer.from(array.buffer,array.byteOffset,array.byteLength)
  let used=0,count=0
  try {
    for await(const chunk of src.stdout){
      let pos=0
      while(pos<chunk.length){
        const length=Math.min(chunk.length-pos,pixels.length-used)
        chunk.copy(pixels,used,pos,pos+length);used+=length;pos+=length
        if(used===pixels.length){
          if(count===0)assert.equal(image.data[3],255,'transparent decoded frame '+f)
          yield image;used=0;count++
        }
      }
    }
    assert.equal((await done)[0],0)
    assert.equal(count,len)
    assert.equal(used,0)
  }finally{
    if(src.exitCode===null)src.kill()
  }
}
async function render(i){
  const output=renderPart(i)
  let frame=0
  if(i===0){
    const channels=games.map(g=>frames(g,g.panel[0],g.panel[1],60,g.panel[2]))
    const panes=channels.map(()=>createCanvas(576,H))
    const ctx=panes.map(p=>p.getContext('2d'))
    for(;frame<60;frame++){
      const decoded=await Promise.all(channels.map(s=>s.next()))
      decoded.forEach((p,k)=>ctx[k].putImageData(p.value,0,0))
      opening(c,frame/FPS,panes);sweep(c,(frame-60)/FPS,lineup[0].color)
      if([0,23,51].includes(frame))writeStill('intro-'+frame)
      await output.push()
    }
    await Promise.all(channels.map(s=>s.next()))
  }else if(i===6){
    for(;frame<150;frame++){
      closing(c,frame/FPS);sweep(c,frame/FPS,'#9cedff')
      if(frame===120)writeStill('last-frame')
      await output.push()
    }
  }else{
    const game=games[i-1]
    for(const [n,from,len] of game.shots){
      for await(const pixels of frames(game,n,from,len)){
        c.putImageData(pixels,0,0)
        title(c,frame/FPS,game)
        sweep(c,frame/FPS,game.color)
        sweep(c,(frame-300)/FPS,i===5?'#9cedff':lineup[i].color)
        if([43,85,153,264].includes(frame))writeStill('part'+i+'-'+frame)
        await output.push();frame++
      }
    }
  }
  await output.close(i===0?60:i===6?150:300)
}
function finish(){
  const clips=[0,1,2,3,4,5,6].map(target),audio='.cache/master.wav'
  for(const f of [...clips,audio])assert(existsSync(f),f)
  writeFileSync('.cache/parts.txt',clips.map(f=>'file '+f.slice(7)).join('\n')+'\n')
  const r=spawnSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','concat','-safe','1','-i','.cache/parts.txt','-i',audio,
    '-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','224k','-ar','48000','-metadata','title=Astra Arcade | 3D Game Collection',
    '-metadata','comment=Original gameplay footage and music','-movflags','+faststart','Astra-Arcade.mp4'],{windowsHide:true,stdio:'inherit'})
  assert.equal(r.status,0)
  const info=probe('Astra-Arcade.mp4')
  assert.equal(+info.nb_frames,1710)
  console.log('Astra-Arcade.mp4',info.width,info.height,info.duration)
}
const tasks=process.argv.slice(2)
try{
  for(const arg of tasks.length?tasks:['0','1','2','3','4','5','6','mux']){
    if(arg==='mux')finish()
    else await render(Number(arg))
  }
}catch(e){console.error(e);process.exit(1)}
