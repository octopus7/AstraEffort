// node promo.mjs preview 1 2 3    ·    node promo.mjs record 1 2 3
// No HTTP route serves local files. Only a blank canvas and the active frame pipe.
import {build} from 'esbuild'
import {createServer} from 'node:http'
import {spawn,execFileSync} from 'node:child_process'
import {once} from 'node:events'
import {createHash} from 'node:crypto'
import {existsSync,readFileSync,writeFileSync,renameSync,mkdirSync} from 'node:fs'
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'

process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const opts=process.argv.slice(2),mode=opts.shift()
assert(['preview','record','sound'].includes(mode))
const shots=opts.length?opts.map(Number):[1,2,3]
const settings=[null,{time:8.35,paint:1},{time:21.28,paint:1},{time:2.58,paint:1}]
const tracks=[],notes=[]
if(mode==='sound')assert.deepEqual(shots,[1,2,3])
const take=process.env.RALLY_TAKE||''
assert(/^[a-z0-9_-]{0,32}$/i.test(take))
const n=144,dir='.cache/promo'+(take?'/'+take:''),cache=dir+'/check',preview=mode==='preview'
const [width,height]=preview?[800,450]:[1920,1080]
mkdirSync(cache,{recursive:true})
const digest=bytes=>createHash('sha256').update(bytes).digest('hex')
const script=await build({entryPoints:['promo-browser.js'],bundle:true,write:false,format:'iife',minify:true,plugins:[{
  name:'test-camera',
  setup(api){
    if(mode==='sound')api.onLoad({filter:/[\\/]src[\\/]sound\.js$/},({path})=>{
      const s=readFileSync(path,'utf8')
      return {contents:s.replace('new AudioContext()','window.offline')
        .replaceAll('ctx.currentTime','window.at').replace("if(ctx.state==='suspended')ctx.resume()",'')}
    })
    api.onLoad({filter:/[\\/]src[\\/]scene\.js$/},({path})=>{
      // Only this in-memory entry point gets a camera and synchronous preload.
      const s=readFileSync(path,'utf8')
      assert(s.includes('trail.update(c,ride)')&&s.includes('while(next<420)prepare()'))
      return {contents:s.replace('trail.update(c,ride)','window.direct(cam,ride,c);trail.update(c,ride)')
        .replace('while(next<420)prepare()','while(next<=length+100)prepare()')}
    })
  }
}]})
let pipe,expected=0
const server=createServer((req,res)=>{
  if(req.url==='/'&&req.method==='GET'){
    res.writeHead(200,{'Content-Type':'text/html'})
    return res.end('<!doctype html><link rel="icon" href="data:,"><style>body{margin:0;overflow:hidden}</style><canvas></canvas>')
  }
  if(!pipe||req.url!=='/frame/'+expected||req.method!=='POST'||+req.headers['content-length']!==width*height*4){
    res.writeHead(400);return res.end()
  }
  const parts=[]
  req.on('data',b=>parts.push(b))
  req.on('end',()=>{
    pipe.write(Buffer.concat(parts),err=>{
      expected++;res.writeHead(err?500:204);res.end()
    })
  })
})
server.listen(0,'127.0.0.1')
await once(server,'listening')
const browser=await chromium.launch({channel:'chrome',headless:true})
try{
  for(const id of shots){
    const {time,paint}=settings[id],file=dir+'/shot'+id
    const errors=[],states=[],start=Date.now()
    const page=await browser.newPage({viewport:{width,height}})
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
    page.on('pageerror',e=>errors.push(e.message))
    await page.goto('http://127.0.0.1:'+server.address().port)
    await page.addScriptTag({content:script.outputFiles[0].text})
    const info=await page.evaluate(a=>startShot(...a),[id,n,time,paint])
    assert.deepEqual(info,[width,height,0])
    if(preview){
      for(const f of [0,36,72,108,n-1]){
        const {image,state}=await page.evaluate(f=>window.preview(f),f)
        writeFileSync(cache+'/draft-'+id+'-'+f+'.png',Buffer.from(image,'base64'))
        console.log(id,f,state.s,state.speed,state.x,state.drift,state.boost)
      }
    }else if(mode==='sound'){
      const {pcm,...note}=await page.evaluate(()=>engineTrack())
      assert(note.peak<1&&note.rms>.001)
      const part=Buffer.from(pcm,'base64')
      assert.equal(part.length,n*3200)
      tracks.push(part);notes.push({id,offset:(id-1)*n/30,...note})
      console.log(id,note.cues,note.peak,note.rms)
    }else if(mode==='record'){
      assert(!existsSync(file+'.mp4'),'Complete take already exists')
      const tmp=cache+'/take'+id+'-'+Date.now()+'.mp4'
      const encoder=spawn('ffmpeg',['-hide_banner','-loglevel','error','-nostdin','-n','-f','rawvideo','-pix_fmt','rgba','-s',width+'x'+height,'-framerate','30','-i','pipe:0','-an','-vf','vflip,scale=out_color_matrix=bt709:out_range=tv','-c:v','libx264','-preset','fast','-threads','4','-crf','14','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-movflags','+faststart',tmp],{windowsHide:true,stdio:['pipe','ignore','inherit']})
      const exited=once(encoder,'exit')
      expected=0;pipe=encoder.stdin
      try{
        for(let f=0;f<n;f++){
          const sample=await page.evaluate(f=>expose(f),f)
          assert.equal(sample.tick,Math.round(time*120)+4*f)
          assert.equal(sample.hit,0)
          states.push(sample)
          if(f%36===0)console.log('shot',id,'frame',f,'km/h',sample.speed,'wall',(Date.now()-start)/1000)
        }
      }finally{pipe.end();pipe=null}
      assert.equal((await exited)[0],0)
      assert.equal(expected,n);assert.deepEqual(errors,[])
      const meta=JSON.parse(execFileSync('ffprobe',['-v','error','-count_frames','-show_streams','-of','json',tmp]))
      assert.equal(meta.streams.length,1)
      const v=meta.streams[0]
      assert.deepEqual([v.codec_name,v.width,v.height,v.pix_fmt,v.r_frame_rate,v.avg_frame_rate,+v.nb_read_frames,+v.duration],['h264',width,height,'yuv420p','30/1','30/1',n,n/30])
      const report={id,utc:new Date().toISOString(),browser:browser.version(),errors,publicSHA256:digest(readFileSync('../../public/games/01/orbit.js')),
        videoSHA256:digest(readFileSync(tmp)),time,paint,n,crf:14,clockHz:120,renderStepHz:480,shutterSamples:[-.5,-.25,0,.25,.5],video:v,states}
      writeFileSync(file+'.json',JSON.stringify(report,null,2))
      renameSync(tmp,file+'.mp4')
      console.log('verified',file+'.mp4',v.width,v.height,v.duration,v.nb_read_frames,report.videoSHA256)
    }
    assert.deepEqual(errors,[])
    await page.close()
  }
  if(mode==='sound'){
    const pcm=Buffer.concat(tracks),b=Buffer.alloc(44)
    b.write('RIFF');b.writeUInt32LE(pcm.length+36,4);b.write('WAVEfmt ',8)
    b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22)
    b.writeUInt32LE(48000,24);b.writeUInt32LE(96000,28);b.writeUInt16LE(2,32)
    b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(pcm.length,40)
    writeFileSync(dir+'/sfx.json',JSON.stringify(notes,null,2),{flag:'wx'})
    writeFileSync(dir+'/sfx.wav',Buffer.concat([b,pcm]),{flag:'wx'})
  }
}finally{await browser.close();server.close()}
