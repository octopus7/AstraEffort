// Validate the actual MP4 timelines and decoded images, plus the three synchronous stereo tracks.
import {execFileSync} from 'node:child_process'
import {readFileSync,writeFileSync,statSync} from 'node:fs'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
const path='.cache/promo/'
const run=(tool,args)=>execFileSync(tool,['-v','error',...args],{cwd:path,windowsHide:true,maxBuffer:10*1024*1024})
const probe=(file,...fields)=>JSON.parse(run('ffprobe',[...fields,'-of','json',file]))
const pcm=file=>run('ffmpeg',['-i',file,'-f','s16le','-'])
const hash=file=>createHash('sha256').update(readFileSync(path+file)).digest('hex')
const report=[],chunks=[]
for(let i=1;i<=3;i++){
  const file='shot'+i+'.mp4',wav='shot'+i+'.wav'
  const {frames,streams}=probe(file,'-show_streams','-show_frames','-show_entries','frame=best_effort_timestamp_time:stream=codec_name,codec_type,width,height,pix_fmt,r_frame_rate,avg_frame_rate,duration,nb_frames,color_space')
  assert.equal(streams.length,1)
  const v=streams[0]
  assert(v.codec_name==='h264'&&v.codec_type==='video'&&v.width===1920&&v.height===1080&&v.pix_fmt==='yuv420p'&&v.r_frame_rate==='30/1'&&v.avg_frame_rate==='30/1'&&Number(v.duration)===5)
  assert.equal(frames.length,150)
  const err=Math.max(...frames.map((f,i)=>Math.abs(Number(f.best_effort_timestamp_time)-i/30)))
  assert(err<.000001)
  const hashes=run('ffmpeg',['-threads','3','-i',file,'-f','framemd5','-']).toString().split('\n').filter(s=>s.startsWith('0,')).map(s=>s.split(',').at(-1).trim())
  assert.equal(new Set(hashes).size,150)
  const a=probe(wav,'-show_entries','stream=codec_name,sample_rate,channels,duration').streams[0]
  assert(a.codec_name==='pcm_s16le'&&a.sample_rate==='48000'&&a.channels===2&&Number(a.duration)===5)
  const b=pcm(wav)
  chunks.push(b)
  let peak=0,total=0,diff=0
  for(let k=0;k<b.length;k+=4){
    const l=b.readInt16LE(k)/32768,r=b.readInt16LE(k+2)/32768
    peak=Math.max(peak,Math.abs(l),Math.abs(r));total+=l*l+r*r;diff+=Math.abs(l-r)
  }
  assert(peak<1&&peak>.01&&diff>0)
  const {clearance}=JSON.parse(readFileSync(path+'shot'+i+'.json'))
  assert(clearance>.26)
  const result={file,bytes:statSync(path+file).size,sha256:hash(file),video:v,unique:hashes.length,maxPtsError:err,minClearance:clearance,wav,audio:a,peakDb:20*Math.log10(peak),meanDb:10*Math.log10(total/(b.length/2))}
  report.push(result)
  console.log(file,result.unique,result.maxPtsError,result.peakDb,result.meanDb)
}
const sum=Buffer.concat(chunks)
assert(sum.equals(pcm('sfx.wav')))
assert.equal(sum.length,15*48000*4)
writeFileSync(path+'audit.json',JSON.stringify({report,concat:'sfx.wav',duration:15,sha256:hash('sfx.wav')},null,2))
