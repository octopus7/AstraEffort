// Compare the archived browser traces without touching the screenshots.
import {readFileSync,writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const d='evidence/round33/'
const read=f=>JSON.parse(readFileSync(f,'utf8'))
const digest=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const old=read('evidence/round32-files.json'),now=read('evidence/round33-files.json')
const changes=[]
for(const {name,sha256} of now.files){
  assert.equal(digest('../../public/games/02/'+name),sha256)
  if(old.files.find(f=>f.name===name).sha256!==sha256)changes.push(name)
}
assert.equal(now.files.length,15);assert.deepEqual(changes,['game.js'])
const history=read('evidence/round28-integrity.json').images.map(s=>({...s,file:'progress/'+s.file}))
for(const n of [29,30,31,32])history.push(...read('evidence/round'+n+'/comparison.json').shots)
for(const {file,sha256} of history)assert.equal(sha256,digest(file),file)
const previousProgressVerified=history.filter(a=>a.file.startsWith('progress/')).length
assert.equal(previousProgressVerified,32)
const report={changes,previousProgressVerified,bytesAdded:now.bytes-old.bytes,gzipAdded:now.gzipLevel9Bytes-old.gzipLevel9Bytes,
  frames:0,paths:0,fullHealth:0,scenes:[],textures:[],shots:[]}
const record=file=>{
  const png=readFileSync(file),width=png.readUInt32BE(16),height=png.readUInt32BE(20)
  assert.equal(png.readUInt32BE(0),0x89504e47)
  assert.equal(width,1280);assert.equal(height,720)
  report.shots.push({file,width,height,sha256:digest(file)})
}
record('progress/033.png')
const logs=part=>['before','after'].map((v,i)=>{
  const data=read(d+v+'-'+part+'.json')
  assert.deepEqual(data.errors,[])
  assert.equal(data.sha256,[old,now][i].files[0].sha256)
  return data
})
const [a,b]=logs('edges')
for(const [i,p] of b.paths.entries()){
  const q=a.paths[i]
  assert.deepEqual([p.width,p.height,p.map,p.side,p.paused],[q.width,q.height,q.map,q.side,q.paused])
  assert.equal(p.frames.length,q.frames.length)
  report.paths++
  for(const [j,{blue,...frame}] of p.frames.entries()){
    const {blue:prev,...before}=q.frames[j]
    assert.deepEqual(before,frame)
    assert(blue>0)
    report.frames++
    if(frame.hp===100)report.fullHealth++
  }
  assert.equal(p.closed.alive,0)
  if(p.map===4){
    assert.equal(p.active.alive,1)
    assert.equal(p.closed.disposed,p.active.disposed+1)
    report.textures.push({width:p.width,side:p.side,active:p.active,closed:p.closed})
  }
}
assert.equal(report.frames,504);assert.equal(report.textures.length,4)
const [c,e]=logs('side')
const rgb=file=>execFileSync('magick',[file,'-alpha','off','-depth','8','rgb:-'],{maxBuffer:3500000})
// Shot recoil is random. Estimate integer displacement in a small search
// window on the untouched, full frame. Scores are mean absolute RGB error.
function offset(x,y,w,h,src,dst){
  let best={error:Infinity}
  for(let dx=-8;dx<=8;dx++)for(let dy=-8;dy<=8;dy++){
    let sum=0
    for(let j=0;j<h;j++)for(let i=0;i<w*3;i++){
      const a=3*(x+1280*(y+j))+i
      sum+=Math.abs(src[a]-dst[a+3*(dx+dy*1280)])
    }
    const error=sum/(w*h*3)
    if(error<best.error)best={dx,dy,error}
  }
  return {box:[x,y,w,h],...best,error:+best.error.toFixed(2)}
}
for(const [i,f] of e.samples.entries()){
  const g=c.samples[i]
  for(const k of ['map','step','key','draws','paused','retry','labels'])assert.deepEqual(g[k],f[k])
  record(g.image);record(f.image)
  const src=rgb(g.image),dst=rgb(f.image)
  const helmet=offset(...(i?[324,410,65,55]:[344,465,64,62]),src,dst)
  const foe=offset(...(i?[619,257,74,58]:[336,267,46,38]),src,dst)
  report.scenes.push({map:f.map,calls:[g.draws,f.draws],triangles:[g.triangles,f.triangles],helmet,foe})
}
const beat=read(d+'heartbeat.json')
assert.equal(beat.sha256,now.files[0].sha256)
assert.deepEqual(beat.trace,read('evidence/round32/final/heartbeat.json').trace)
assert.deepEqual(beat.errors,[])
console.log(JSON.stringify({...report,textures:report.textures.length,shots:report.shots.length}))
if(process.argv.includes('--save'))writeFileSync(d+'comparison.json',JSON.stringify(report,null,2)+'\n',{flag:'wx'})
