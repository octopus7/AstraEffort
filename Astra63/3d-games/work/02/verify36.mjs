// Run from work/02. Reads the original Chrome records and decodes each cut.
import {createHash} from 'node:crypto'
import {readFileSync,writeFileSync,readdirSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const read=f=>JSON.parse(readFileSync(f,'utf8'))
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const dir='evidence/round36/',promo='.cache/promo/',pub='../../public/games/02/'
const prior=read('evidence/round35-files.json'),now=read('evidence/round36-files.json')
const version=(manifest,name)=>manifest.files.find(x=>x.name===name)
assert.deepEqual(readdirSync(pub).sort(),now.files.map(x=>x.name).sort())
for(const f of now.files)assert.equal(sha(pub+f.name),f.sha256,f.name)
const changes=now.files.filter(f=>f.sha256!==version(prior,f.name).sha256).map(x=>x.name)
assert.deepEqual(changes.sort(),['game.js','style.css'])
assert.doesNotMatch(readFileSync(pub+'game.js','utf8'),/reel-rig|recordFrame|filmFrame|\.cache\/promo/)
const old=read('evidence/round28-integrity.json').images.map(x=>({...x,file:'progress/'+x.file}))
for(let n=29;n<=35;n++)old.push(...read('evidence/round'+n+'/comparison.json').shots)
for(const x of old)assert.equal(sha(x.file),x.sha256,x.file)
const files=['progress/036.png',...readdirSync(dir).filter(f=>f.endsWith('.png')).map(f=>dir+f)]
const shots=files.map(file=>{
  const b=readFileSync(file)
  assert.equal(b.readUInt32BE(0),0x89504e47)
  return {file,width:b.readUInt32BE(16),height:b.readUInt32BE(20),sha256:sha(file)}
})
assert.equal(shots[0].width,1280);assert.equal(shots[0].height,720)
const portrait=[]
for(const size of ['320x568','390x844','768x1024']){
  const [before,after]=['before','after'].map((v,i)=>{
    const data=read(dir+v+'-'+size+'.json'),build=i?now:prior
    assert.equal(data.sha256,version(build,'game.js').sha256)
    assert.equal(data.css,version(build,'style.css').sha256)
    assert.deepEqual(data.errors,[])
    return data.maps
  })
  for(const a of after){
    const b=before.find(x=>x.name===a.name)
    const gameplay=({i,hp,kills,ammo,alarm})=>[i,hp,kills,ammo,alarm]
    assert.deepEqual(a.frames.map(gameplay),b.frames.map(gameplay))
    assert.deepEqual(a.paused,b.paused);assert.deepEqual(a.retry,b.retry)
    assert.deepEqual(a.retry.slice(-2),['100','28'])
    assert.equal(a.all.n,b.all.n)
    assert(a.all.obscuredPct<b.all.obscuredPct)
    portrait.push({size,map:a.name,pairs:a.frames.length,warnings:a.all.n,before:b.all.obscuredPct,after:a.all.obscuredPct,paused:a.paused})
  }
}
const pairs=portrait.reduce((s,x)=>s+x.pairs,0),warnings=portrait.reduce((s,x)=>s+x.warnings,0)
const open=read(dir+'open/report.json').entries
assert(open.length===4&&open.every(e=>!e.errors.length))
const first=[...new Set(open.find(x=>x.variant==='saveData').beforeStart)]
const firstBytes=first.reduce((s,k)=>s+version(now,k).bytes,0)
const mapReport=read(dir+'maps/report.json')
assert.deepEqual(mapReport.errors,[])
const singleMissions=mapReport.checks.flatMap(c=>c.missions).length
assert.equal(singleMissions,15)
const log=readFileSync(dir+'desktop/log.txt','utf8')
assert(log.includes('HAVEN SAVED')&&log.includes('Defeat confirmed')&&log.includes('No browser errors'))
const scores={desktop:[...log.matchAll(/([\d,]+) MISSION SCORE/g)].reduce((s,m)=>s+Number(m[1].replaceAll(',','')),0)}
for(const size of ['568x320','390x844']){
  const t=read(dir+'touch-'+size+'/report.json')
  assert(!t.errors.length&&t.clears.length===5&&t.clears.at(-1).heading==='HAVEN SAVED'&&t.restarted)
  scores[size]=t.total
}
const hazards=read(dir+'hazards-timing.json'),heart=read(dir+'heartbeat.json')
assert(hazards.checks.length===5&&hazards.checks.every(c=>c.hpAfter===100)&&!hazards.errors.length)
assert(heart.minPrograms===4&&heart.dark&&heart.fastFrames&&!heart.errors.length)
const run=(bin,args)=>execFileSync(bin,args,{encoding:'utf8',windowsHide:true})
const probe=(file,what)=>JSON.parse(run('ffprobe',['-v','error','-show_entries',what,'-of','json',file]))
const video=[]
for(const n of [1,2,3]){
  const file=promo+'shot'+n+'.mp4',info=read(promo+'shot'+n+'.json')
  assert.equal(info.publicHash,version(now,'game.js').sha256)
  assert.equal(sha(file),info.sha256);assert.deepEqual(info.errors,[])
  const {streams,frames}=probe(file,'stream=codec_name,codec_type,width,height,pix_fmt,r_frame_rate,avg_frame_rate,duration,color_space:frame=best_effort_timestamp_time')
  assert.equal(streams.length,1)
  const v=streams[0]
  assert.deepEqual([v.codec_name,v.width,v.height,v.pix_fmt,v.r_frame_rate,v.avg_frame_rate,+v.duration,v.color_space],['h264',1920,1080,'yuv420p','30/1','30/1',5,'bt709'])
  assert.equal(frames.length,150)
  assert(frames.every((f,i)=>Math.abs(+f.best_effort_timestamp_time-i/30)<1e-6))
  const digests=run('ffmpeg',['-v','error','-threads','3','-i',file,'-an','-threads','2','-f','framemd5','-']).split(/\r?\n/).filter(l=>l&&!l.startsWith('#')).map(l=>l.split(',').at(-1).trim())
  const unique=new Set(digests).size
  assert.equal(unique,150)
  video.push({file,bytes:info.bytes,sha256:info.sha256,frames:frames.length,unique,stream:v})
}
const audio=read(promo+'sfx.json'),wav=promo+'sfx.wav'
assert.equal(audio.sha256,sha(wav))
const [sound]=probe(wav,'stream=codec_name,sample_rate,channels,duration').streams
assert.deepEqual([sound.codec_name,+sound.sample_rate,sound.channels,+sound.duration],['pcm_s16le',48000,1,18])
const offsets=audio.cuts.map(c=>c.offset)
assert.deepEqual(offsets,[0,6,12])
const report={changes,bytesAdded:now.bytes-prior.bytes,gzipAdded:now.gzipLevel9Bytes-prior.gzipLevel9Bytes,first,firstBytes,previousProgressVerified:old.filter(x=>x.file.startsWith('progress/')).length,oldPngVerified:old.length,shots,pairs,warnings,portrait,singleMissions,scores,video,sfx:{file:wav,sha256:audio.sha256,offsets,peakDbFs:20*Math.log10(audio.peak),stream:sound}}
console.log(JSON.stringify(report,null,2))
if(process.argv.includes('--save'))writeFileSync(dir+'comparison.json',JSON.stringify(report,null,2)+'\n',{flag:'wx'})
