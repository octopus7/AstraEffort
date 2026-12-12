import { execFileSync } from 'node:child_process'
import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { statSync, mkdirSync, readFileSync } from 'node:fs'
import assert from 'node:assert/strict'

process.chdir(dirname(fileURLToPath(import.meta.url)))
mkdirSync('.cache',{recursive:true})
const full='Astra-Arcade.mp4',small='Astra-Arcade-720p.mp4'
const run=(command,...args)=>execFileSync(command,args,{windowsHide:true,maxBuffer:32*1024*1024})
const ffmpeg=(...args)=>run('ffmpeg','-v','error','-nostdin','-y',...args)
const checkOnly=process.argv.includes('--check')
if (!checkOnly && !process.argv.includes('--stills')) {
  // Reserve room for AAC and the MP4 index within 24 MB.
  const video=['-i',full,'-map','0:v','-vf','scale=1280:720:flags=lanczos,format=yuv420p',
    '-c:v','libx264','-preset','slow','-threads','6','-g','60','-b:v','3100k',
    '-maxrate','5500k','-bufsize','6200k','-passlogfile','.cache/share','-pass']
  ffmpeg(...video,'1','-an','-f','null','-')
  ffmpeg(...video,'2','-map','0:a','-c:a','copy','-movflags','+faststart',small)
}
if (!checkOnly) {
  ffmpeg('-i',full,'-vf','select=eq(n\\,1709)','-frames:v','1','-quality','94','lineup.webp')
  const shots=JSON.parse(readFileSync('cuts.json','utf8')).slice(0,5)
  const offsets=[[40,40,41],[29,36,104],[56,63,87],[42,48,64],[38,55,83]]
  let first=60
  const pick=shots.flatMap((g,i)=>g.shots.map(([,,len],j)=>{
    assert(offsets[i][j]<len)
    const sample=first+offsets[i][j]
    first+=len
    return 'eq(n,'+sample+')'
  }))
  assert(first===1560)
  ffmpeg('-i',full,'-vf',"select='"+pick.join('+')+"',scale=512:288:flags=lanczos,tile=3x5:padding=6:margin=6:color=0x090d26",
    '-frames:v','1','-quality','86','shots.webp')
}
for (const file of [full,small]) {
  const {streams:[v,a],format}=JSON.parse(run('ffprobe','-v','error','-of','json','-show_format','-show_streams',file))
  const size=statSync(file).size
  assert.deepEqual([v.codec_name,v.pix_fmt,v.avg_frame_rate,+v.nb_frames,+v.duration],['h264','yuv420p','30/1',1710,57])
  assert.deepEqual([v.width,v.height],file===small?[1280,720]:[1920,1080])
  assert.deepEqual([a.codec_name,a.channels,+a.sample_rate],['aac',2,48000])
  assert(Math.abs(+a.duration-57)<.025 && +format.duration<=57.025)
  if (file===small)assert(size<24000000)
  // Decode both streams, measuring motion outside of transition masks on each shot.
  const w=160,h=90,n=w*h
  const frames=ffmpeg('-xerror','-i',file,'-vf','scale=160:90,format=gray','-an','-f','rawvideo','-')
  assert.equal(frames.length,1710*n)
  const motion=[]
  for(let start=0;start<=1560;start+=start===0?60:300){
    let min=255,diff=0,prev=null
    const end=start===0?60:start===1560?1710:start+300
    for(let i=start+9;i<end-9;i++){
      const f=frames.subarray(i*n,(i+1)*n)
      let light=0,delta=0
      for(let x=0;x<n;x++){light+=f[x];if(prev)delta+=Math.abs(prev[x]-f[x])}
      min=Math.min(min,light/n)
      if(delta/n>.4)diff++
      prev=f
    }
    assert(min>10,'Dark frame in part starting '+start)
    assert(diff>=(end-start-19)*(start===1560?.03:.89),'Missing motion in part starting '+start)
    motion.push(diff)
  }
  const bytes=ffmpeg('-xerror','-i',file,'-vn','-ac','2','-f','f32le','-')
  const audio=new Float32Array(bytes.buffer,bytes.byteOffset,bytes.byteLength/4)
  let peak=0
  for (let sec=0;sec<57;sec++){
    let sum=0
    for(let i=sec*96000;i<(sec+1)*96000;i++){
      peak=Math.max(peak,Math.abs(audio[i]))
      sum+=audio[i]**2
    }
    assert(sum/96000>.00005,'Silent second '+sec)
  }
  assert(peak<1)
  console.log(file,{size,motion,peak,seconds:+format.duration})
}
