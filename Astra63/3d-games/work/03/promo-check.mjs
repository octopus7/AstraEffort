// Verify the actual files the editor consumes, including every video PTS
// and decoded frame, independently from the live browser render log.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {readFile,writeFile,copyFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {root} from './server.mjs'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const dir='.cache/promo/',out='.cache/evidence/'
const run=(exe,args)=>execFileSync(exe,['-v','error',...args],{windowsHide:true,encoding:'utf8'})
const probe=(file,entries)=>JSON.parse(run('ffprobe',['-count_frames','-show_entries',entries,'-of','json',file]))
const digest=async file=>createHash('sha256').update(await readFile(file)).digest('hex')
const report={when:new Date().toISOString(),game:await digest(new URL('game.js',root)),shots:[],errors:[]}
for(let i=1;i<=3;i++){
  const base=dir+'shot'+i,video=base+'.mp4',wav=base+'.wav'
  const capture=JSON.parse(await readFile(base+'.json','utf8'))
  const sfx=JSON.parse(await readFile(base+'-sfx.json','utf8'))
  const info=probe(video,'stream=codec_name,width,height,pix_fmt,r_frame_rate,avg_frame_rate,duration,nb_read_frames,nb_frames:frame=best_effort_timestamp_time')
  assert.equal(info.streams.length,1)
  assert.deepEqual(info.streams[0],capture.media)
  const n=capture.frames
  assert.ok(n>=120&&n===capture.unique)
  assert.equal(info.frames.length,n)
  const times=info.frames.map(f=>+f.best_effort_timestamp_time)
  const drift=Math.max(...times.map((t,j)=>Math.abs(t-j/30)))
  assert.ok(drift<.000001)
  const hashes=run('ffmpeg',['-i',video,'-f','framemd5','-']).trim().split(/\r?\n/).filter(q=>q[0]!=='#').map(q=>q.split(',').at(-1).trim())
  const unique=new Set(hashes).size
  assert.equal(unique,n)
  assert.equal(await digest(video),capture.sha256)
  const audio=probe(wav,'stream=codec_name,sample_rate,channels,duration').streams
  assert.deepEqual(audio,[{codec_name:'pcm_s16le',sample_rate:'48000',channels:1,duration:(n/30+1.5).toFixed(6)}])
  assert.equal(sfx.game,report.game)
  assert.deepEqual(capture.events,sfx.events)
  assert.ok(sfx.peak>.03&&sfx.peak<1)
  report.shots.push({video,wav,bytes:capture.bytes,sha256:capture.sha256,captureGame:capture.game,sourceFrames:capture.unique,decodedUnique:unique,ptsMaxErrorSeconds:drift,
    media:capture.media,samples:[0,Math.floor(n/2),n-1],events:capture.events,audio:audio[0],wavSHA256:await digest(wav),peak:sfx.peak,rms:sfx.rms})
  console.log(i,capture.bytes,n,unique,capture.media.duration,audio[0].duration,drift)
}
await copyFile(dir+'shot1.wav',out+'soar.wav')
await writeFile(out+'promo.json',JSON.stringify(report,null,2)+'\n')
