// Run from work/04. node promo.mjs --draft   |   node promo.mjs 1 2 3
import {chromium} from 'playwright-core'
import {createServer} from 'node:http'
import {build} from 'esbuild'
import {readFile,writeFile,mkdir,rename} from 'node:fs/promises'
import {spawn,execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {once} from 'node:events'
import assert from 'node:assert/strict'

const dir='.cache/promo',draft=process.argv.includes('--draft'),frames=150
const list=process.argv.slice(2).filter(v=>/^[123]$/.test(v)).map(Number)
const width=draft?960:1920,height=width*9/16
const chromepath='C:/Program Files/Google/Chrome/Application/chrome.exe'
const ff=(...args)=>execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y',...args],{windowsHide:true})
const files={'/':['text/html','<!doctype html><link rel="icon" href="data:,"><canvas></canvas><script src="./view.js"></script>'],
  '/view.js':['text/javascript',(await build({entryPoints:['promo-camera.js'],bundle:true,write:false,target:'es2020',format:'iife'})).outputFiles[0].contents],
  '/lights.webp':['image/webp',await readFile('lights.webp')]}
await mkdir(dir,{recursive:true})
const browser=await chromium.launch({executablePath:chromepath,headless:true,args:['--enable-webgl','--enable-unsafe-swiftshader','--disable-backgrounding-occluded-windows','--disable-renderer-backgrounding']})
async function shot(n){
  const prefix=dir+'/shot'+n,part=prefix+'.encoding.mp4'
  const scene=await browser.newPage({viewport:{width,height}})
  const errors=[],digests=new Set(),begin=Date.now()
  scene.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text())}})
  scene.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  const enc=spawn('ffmpeg',['-v','error','-y','-f','rawvideo','-pixel_format','rgba','-video_size',width+'x'+height,'-framerate','30','-i','pipe:0',
    ...draft?['-vf','vflip,scale=576:324,tile=1x5','-frames:v','1',prefix+'-draft.png']:
    ['-vf','vflip,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-preset','fast','-threads','4','-crf','14','-pix_fmt','yuv420p','-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709','-movflags','+faststart','-an','-r','30',part]],{windowsHide:true,stdio:['pipe','ignore','inherit']})
  const done=once(enc,'exit')
  let count=0,pcm
  const server=createServer(async(req,res)=>{
    try{
      if(req.method==='POST'){
        const chunks=[]
        for await(const c of req)chunks.push(c)
        const b=Buffer.concat(chunks)
        if(req.url==='/sound'){
          assert.equal(b.length,frames*48000/30*8);pcm=b
        }else{
          const k=Number(req.url.split('/').at(-1))
          assert.equal(k,draft?[0,37,75,112,149][count]:count)
          assert.equal(b.length,width*height*4)
          digests.add(createHash('sha256').update(b).digest('hex'))
          await new Promise((resolve,reject)=>enc.stdin.write(b,e=>e?reject(e):resolve()))
          count++
          if(count%30===0)console.log('shot',n,count,'frames',(Date.now()-begin)/1000,'s')
        }
        res.end();return
      }
      const file=files[req.url]
      if(!file){res.writeHead(404);res.end();return}
      res.writeHead(200,{'Content-Type':file[0],'Cache-Control':'no-store'})
      res.end(file[1])
    }catch(e){console.error(e);res.writeHead(500);res.end(e.message)}
  })
  try{
    server.listen(0,'127.0.0.1');await once(server,'listening')
    await scene.goto('http://127.0.0.1:'+server.address().port+'/')
    const result=await scene.evaluate(opt=>window.capture(opt),{shot:n,frames,draft})
    enc.stdin.end()
    assert.equal((await done)[0],0)
    assert.deepEqual(errors,[]);assert.equal(count,draft?5:frames)
    assert.equal(digests.size,count)
    console.log('Shot',n,'unique',digests.size,'times',result.sounds,'walk',result.travel,'steps',result.steps.length,'MSAA',result.samples)
    if(draft){
      await writeFile(prefix+'-draft.json',JSON.stringify(result,null,2))
      return
    }
    const probe=JSON.parse(execFileSync('ffprobe',['-v','error','-count_frames','-show_entries','stream=codec_name,codec_type,pix_fmt,width,height,r_frame_rate,avg_frame_rate,nb_frames,nb_read_frames,duration','-of','json',part],{encoding:'utf8',windowsHide:true}))
    assert.equal(probe.streams.length,1)
    const v=probe.streams[0]
    assert(v.codec_name==='h264'&&v.codec_type==='video'&&v.pix_fmt==='yuv420p'&&v.width===width&&v.height===height&&v.avg_frame_rate==='30/1'&&v.r_frame_rate==='30/1'&&Number(v.nb_read_frames)===frames&&Number(v.duration)===5)
    console.log(n,v)
    await rename(part,prefix+'.mp4')
    assert(pcm)
    execFileSync('ffmpeg',['-v','error','-y','-f','f32le','-ar','48000','-ac','2','-i','pipe:0','-c:a','pcm_s16le',prefix+'.wav'],{input:pcm,windowsHide:true})
    ff('-i',prefix+'.mp4','-vf',"select='eq(n,0)+eq(n,75)+eq(n,149)',scale=704:396,tile=1x3",'-frames:v','1',dir+'/check'+n+'.png')
    await writeFile(prefix+'.json',JSON.stringify({video:v,uniqueFrames:digests.size,errors,seconds:(Date.now()-begin)/1000,...result},null,2))
  }finally{if(!enc.stdin.writableEnded)enc.stdin.end();await scene.close();server.close()}
}
try{
  for(const n of list.length?list:[1,2,3])await shot(n)
  if(!draft&&(!list.length||list.length===3)){
    ff(...[1,2,3].flatMap(n=>['-i',dir+'/shot'+n+'.wav']),'-filter_complex','[0:a][1:a][2:a]concat=n=3:v=0:a=1','-c:a','pcm_s16le',dir+'/sfx.wav')
  }
}finally{await browser.close()}
