// Inspect the independent source takes with their actual display timestamps.
// node promo-check.mjs [shot number ...]   (default 1 2 3)
import {readFileSync,writeFileSync,mkdirSync,statSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const take=process.env.RALLY_TAKE||''
assert(/^[a-z0-9_-]{0,32}$/i.test(take))
const dir='.cache/promo/'+(take?take+'/':''),cache=dir+'check/'
mkdirSync(cache,{recursive:true})
const read=name=>JSON.parse(readFileSync(dir+name+'.json','utf8'))
const call=(tool,args)=>execFileSync(tool,['-v','error',...args],{windowsHide:true,encoding:'utf8',maxBuffer:4<<20})
const meta=(filename,entries)=>JSON.parse(call('ffprobe',['-of','json','-show_entries',entries,filename]))
const sha=file=>createHash('sha256').update(readFileSync(file)).digest('hex')
const notes=read('sfx')
const sound=meta(dir+'sfx.wav','stream=codec_name,channels,sample_rate,duration')
assert.deepEqual(sound.streams,[{codec_name:'pcm_s16le',sample_rate:'48000',channels:1,duration:'14.400000'}])
const shots=process.argv.length>2?process.argv.slice(2).map(Number):[1,2,3]
for(const id of shots){
  const name='shot'+id,movie=dir+name+'.mp4'
  const r=read(name)
  assert.deepEqual(r.errors,[])
  assert.equal(r.publicSHA256,sha('../../public/games/01/orbit.js'))
  assert.equal(r.videoSHA256,sha(movie))
  assert.deepEqual(notes[id-1].states,r.states,'Engine clock divergence in '+name)
  const result=meta(movie,'stream=codec_name,width,height,avg_frame_rate,r_frame_rate,pix_fmt,duration,nb_frames,color_space:frame=best_effort_timestamp_time')
  assert.equal(result.streams.length,1)
  const {streams:[v],frames}=result
  assert.deepEqual([v.codec_name,v.pix_fmt,v.width,v.height,v.r_frame_rate,v.avg_frame_rate,+v.duration,+v.nb_frames,frames.length,r.states.length],
    ['h264','yuv420p',1920,1080,'30/1','30/1',4.8,144,144,144])
  const count=frames.length,mid=count/2
  for(let i=0;i<count;i++){
    assert(Math.abs(+frames[i].best_effort_timestamp_time-i/30)<.000001)
    if(i){
      assert.equal(r.states[i].tick-r.states[i-1].tick,4)
      assert(r.states[i].s>r.states[i-1].s)
    }
    assert.equal(r.states[i].hit,0)
  }
  const stream=call('ffmpeg',['-threads','2','-i',movie,'-map','0:v:0','-f','framemd5','pipe:1'])
  const distinct=new Set(stream.split('\n').filter(l=>l.startsWith('0,')).map(l=>l.split(',').at(-1).trim())).size
  assert.equal(distinct,count)
  const sampleFrames=[0,mid,count-1]
  call('ffmpeg',['-y','-threads','2','-i',movie,'-vf',"select='"+sampleFrames.map(i=>'eq(n,'+i+')').join('+')+"',scale=864:-2:flags=lanczos",'-fps_mode','passthrough','-threads','2','-start_number','0',cache+name+'-%d.png'])
  const speeds=r.states.map(s=>s.speed)
  const stats={shot:id,sha256:r.videoSHA256,bytes:statSync(movie).size,stream:v,distinct,frames:sampleFrames.map(i=>[i,r.states[i]]),minSpeed:Math.min(...speeds),maxSpeed:Math.max(...speeds),audio:sound.streams[0],offset:notes[id-1].offset,cues:notes[id-1].cues,matchedAudioFrames:count,utc:new Date().toISOString()}
  writeFileSync((take?cache:'review/round-039/')+name+'-check.json',JSON.stringify(stats,null,2))
  console.log(name,stats.bytes,distinct,'unique frames',stats.minSpeed,stats.maxSpeed,'km/h',stats.matchedAudioFrames,'sound states')
}
