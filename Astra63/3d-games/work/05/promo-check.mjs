import {execFileSync} from 'node:child_process'
import {readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {strict as assert} from 'node:assert'
const hash=data=>createHash('sha256').update(data).digest('hex')
const game=hash(await readFile('../../public/games/05/freight.js'))
const cmd=(file,params)=>execFileSync(file,['-v','error',...params],{encoding:'utf8',windowsHide:true})
for(const key of process.argv.slice(2)){
  assert(/^[123]$/.test(key))
  const root='.cache/promo/shot'+key,path=root+'.mp4',file=await readFile(path)
  const input=JSON.parse(await readFile(root+'.json','utf8'))
  assert.equal(input.bundle,game)
  assert.equal(input.unique,150)
  assert.equal(input.inputs,150)
  assert.deepEqual(input.errors,[])
  const {streams}=JSON.parse(cmd('ffprobe',['-count_frames','-show_streams','-of','json',path]))
  assert.equal(streams.length,1)
  const {codec_type,codec_name,width,height,pix_fmt,avg_frame_rate,r_frame_rate,duration,nb_frames,nb_read_frames,color_space}=streams[0]
  assert.deepEqual([codec_type,codec_name,width,height,pix_fmt,avg_frame_rate,r_frame_rate,+duration,+nb_frames,+nb_read_frames],
    ['video','h264',1920,1080,'yuv420p','30/1','30/1',5,150,150])
  const pts=JSON.parse(cmd('ffprobe',['-select_streams','v','-show_entries','frame=pts_time','-of','json',path])).frames
  assert(pts.length===150&&pts.every(({pts_time},i)=>Math.abs(pts_time-i/30)<1e-6))
  const digest=cmd('ffmpeg',['-threads','2','-i',path,'-f','framemd5','-']).trim().split(/\r?\n/).filter(s=>s[0]!=='#').map(s=>s.split(',').at(-1).trim())
  const unique=new Set(digest).size
  assert.equal(unique,150)
  assert(file.includes('crf=14.0'))
  const frames=[0,75,149]
  cmd('ffmpeg',['-y','-threads','2','-i',path,'-vf','select=eq(n\\,0)+eq(n\\,75)+eq(n\\,149),scale=960:540:flags=lanczos,tile=1x3',
    '-frames:v','1','-threads','1',root+'-review.png'])
  const chosen=frames.map(i=>input.records[i])
  const delta=input.records.map((r,i,z)=>i?r.miles-z[i-1].miles:0).slice(1)
  const report={date:'2026-12-13',path,bytes:file.length,sha256:hash(file),bundle:game,shot:input.shot,
    codec_name,crf:14,pix_fmt,color_space,width,height,duration,avg_frame_rate,nb_frames,nb_read_frames,
    audio:false,uniqueInput:input.unique,uniqueDecoded:unique,ptsInterval:'1/30',elapsedMs:new Date(input.end)-new Date(input.start),
    travel:[Math.min(...delta),Math.max(...delta)],chosen}
  assert(report.travel[0]>0)
  await writeFile('checks/32-shot'+key+'.json',JSON.stringify(report,null,2),{flag:'wx'})
  console.log(path,report.bytes,report.codec_name,width,height,pix_fmt,duration,avg_frame_rate,nb_read_frames,unique,report.travel)
}
